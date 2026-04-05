const Razorpay = require('razorpay');
const logger = require('../utils/logger');

let razorpay;

function getRazorpay() {
  if (!razorpay) {
    razorpay = new Razorpay({
      key_id:     process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpay;
}

/**
 * Send real UPI payout via Razorpay X
 * Docs: https://razorpay.com/docs/razorpay-x/payouts/
 */
exports.sendUPIPayout = async ({ upiId, amount, claimId, workerName }) => {
  const rp = getRazorpay();

  // Step 1: Create fund account for UPI
  logger.info(`Creating fund account for UPI: ${upiId}`);

  const contactRes = await rp.contacts.create({
    name:         workerName,
    type:         'employee',
    reference_id: claimId,
  });

  const fundAccountRes = await rp.fundAccount.create({
    contact_id:   contactRes.id,
    account_type: 'vpa',
    vpa: {
      address: upiId,
    },
  });

  // Step 2: Create payout
  logger.info(`Initiating payout of ₹${amount} to ${upiId} for claim ${claimId}`);

  const payoutRes = await rp.payouts.create({
    account_number: process.env.RAZORPAY_ACCOUNT_NUMBER,
    fund_account_id: fundAccountRes.id,
    amount:          amount * 100,  // paise
    currency:        'INR',
    mode:            'UPI',
    purpose:         'payout',
    queue_if_low_balance: true,
    reference_id:    claimId,
    narration:       `GigShield Claim ${claimId}`,
  });

  logger.info(`Payout created: ${payoutRes.id}, status: ${payoutRes.status}`);

  return {
    success:       true,
    payoutId:      payoutRes.id,
    utr:           payoutRes.utr || null,
    status:        payoutRes.status,
    amount:        payoutRes.amount / 100,
    mode:          payoutRes.mode,
    processedAt:   new Date(),
  };
};

/**
 * Check payout status
 */
exports.getPayoutStatus = async (payoutId) => {
  const rp = getRazorpay();
  const payout = await rp.payouts.fetch(payoutId);
  return {
    payoutId: payout.id,
    status:   payout.status,
    utr:      payout.utr,
    amount:   payout.amount / 100,
  };
};
