const Claim = require('../models/Claim');
const logger = require('../utils/logger');

/**
 * Multi-layer AI fraud scoring engine
 * Returns score 0-100 (higher = more suspicious)
 */
exports.computeFraudScore = async (worker, disruptionData, claimData) => {
  const flags = [];
  let score = 0;

  // 1. Velocity Check — how many claims in last 30 days?
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentClaims = await Claim.countDocuments({
    worker: worker._id,
    createdAt: { $gte: thirtyDaysAgo },
    status: { $ne: 'rejected' },
  });

  if (recentClaims >= 5) {
    score += 35;
    flags.push(`High claim velocity: ${recentClaims} claims in 30 days`);
  } else if (recentClaims >= 3) {
    score += 15;
    flags.push(`Elevated claim frequency: ${recentClaims} claims in 30 days`);
  }

  // 2. Same disruption type repeated
  const sameTypeRecent = await Claim.countDocuments({
    worker: worker._id,
    disruptionType: claimData.disruptionType,
    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
  });
  if (sameTypeRecent >= 2) {
    score += 20;
    flags.push(`Repeated ${claimData.disruptionType} claim within 7 days`);
  }

  // 3. City mismatch — worker's registered city vs disruption city
  if (worker.city !== claimData.city) {
    score += 30;
    flags.push(`City mismatch: registered in ${worker.city}, claim for ${claimData.city}`);
  }

  // 4. Policy not active
  if (!worker.policyActive) {
    score += 40;
    flags.push('Policy not active at time of claim');
  }

  // 5. UPI not set
  if (!worker.upiId) {
    score += 10;
    flags.push('No UPI ID registered');
  }

  // 6. New worker — joined less than 3 days ago
  const daysSinceJoin = (Date.now() - new Date(worker.createdAt)) / (1000 * 60 * 60 * 24);
  if (daysSinceJoin < 3) {
    score += 15;
    flags.push(`New account: joined ${Math.round(daysSinceJoin)} day(s) ago`);
  }

  // 7. Claim amount suspiciously high vs earnings
  const maxReasonablePayout = worker.weeklyEarning * 0.8;
  if (claimData.payoutAmount > maxReasonablePayout) {
    score += 10;
    flags.push(`Payout ₹${claimData.payoutAmount} exceeds 80% of weekly earning`);
  }

  const finalScore = Math.min(100, score);
  logger.info(`Fraud score for worker ${worker._id}: ${finalScore} | Flags: ${flags.join('; ')}`);

  return {
    score: finalScore,
    flags,
    verdict: finalScore >= 70 ? 'HOLD' : finalScore >= 35 ? 'REVIEW' : 'APPROVED',
  };
};
