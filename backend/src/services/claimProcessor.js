const User = require('../models/User');
const Claim = require('../models/Claim');
const DisruptionEvent = require('../models/DisruptionEvent');
const { computeFraudScore } = require('./fraudService');
const { sendUPIPayout } = require('./payoutService');
const { sendClaimAlert, sendPayoutAlert } = require('./smsService');
const { calculatePayout, isPlanEligible } = require('./riskEngine');
const logger = require('../utils/logger');

/**
 * Called by cron job when a disruption is detected.
 * Finds all eligible workers in the city and auto-processes claims.
 */
exports.processDisruptionEvent = async (disruptionData) => {
  const { city, type, value, severity, raw } = disruptionData;
  logger.info(`Processing disruption: ${type} in ${city} (${value})`);

  // Save disruption event
  const event = await DisruptionEvent.create({
    city, type, value, severity,
    apiSource: raw?.source || 'API',
    rawData: raw,
  });

  // Find all active workers in this city whose plan covers this disruption
  const workers = await User.find({
    city,
    status: 'active',
    policyActive: true,
  });

  const processedClaims = [];

  for (const worker of workers) {
    if (!isPlanEligible(worker.plan, type)) {
      logger.info(`Worker ${worker._id} plan (${worker.plan}) doesn't cover ${type}`);
      continue;
    }

    // Prevent duplicate claim for same disruption
    const existingClaim = await Claim.findOne({
      worker: worker._id,
      disruptionType: type,
      city,
      createdAt: { $gte: new Date(Date.now() - 12 * 60 * 60 * 1000) }, // within 12 hrs
    });

    if (existingClaim) {
      logger.info(`Duplicate claim skipped for worker ${worker._id}`);
      continue;
    }

    // Calculate payout
    const hoursLost = estimateHoursLost(severity);
    const payoutAmount = calculatePayout({
      weeklyEarning: worker.weeklyEarning,
      hoursLost,
      plan: worker.plan,
    });

    // Fraud check
    const fraud = await computeFraudScore(worker, disruptionData, {
      disruptionType: type,
      city,
      payoutAmount,
    });

    // Create claim
    const claim = await Claim.create({
      worker:          worker._id,
      disruptionType:  type,
      disruptionValue: value,
      city,
      disruptionStart: new Date(),
      weeklyEarning:   worker.weeklyEarning,
      hoursLost,
      payoutAmount,
      planAtClaim:     worker.plan,
      triggerType:     'automatic',
      apiDataSnapshot: raw,
      fraudScore:      fraud.score,
      fraudFlags:      fraud.flags,
      upiId:           worker.upiId,
      status:          fraud.verdict === 'HOLD' ? 'fraud_check' : 'approved',
    });

    event.claimsTriggered.push(claim._id);

    // Send SMS alert
    if (worker.phone) {
      await sendClaimAlert(worker.phone, worker.name, payoutAmount, type, claim.claimId);
    }

    // Auto-payout if approved and UPI exists
    if (fraud.verdict === 'APPROVED' && worker.upiId) {
      try {
        const payout = await sendUPIPayout({
          upiId:      worker.upiId,
          amount:     payoutAmount,
          claimId:    claim.claimId,
          workerName: worker.name,
        });

        claim.status      = 'paid';
        claim.payoutTxnId = payout.payoutId;
        claim.payoutUtr   = payout.utr;
        claim.paidAt      = new Date();
        await claim.save();

        if (worker.phone) {
          await sendPayoutAlert(worker.phone, worker.name, payoutAmount, claim.claimId, payout.utr);
        }

        logger.info(`✅ Payout ₹${payoutAmount} → ${worker.upiId} | Claim: ${claim.claimId} | UTR: ${payout.utr}`);
      } catch (payoutErr) {
        logger.error(`Payout failed for claim ${claim.claimId}: ${payoutErr.message}`);
        claim.status = 'failed';
        await claim.save();
      }
    }

    processedClaims.push(claim);
  }

  await event.save();
  logger.info(`Disruption ${type}@${city}: ${processedClaims.length} claims processed`);
  return processedClaims;
};

function estimateHoursLost(severity) {
  switch (severity) {
    case 'CRITICAL': return 8;
    case 'HIGH':     return 6;
    case 'MEDIUM':   return 4;
    default:         return 3;
  }
}
