const twilio = require('twilio');
const logger = require('../utils/logger');

let client;
function getTwilio() {
  if (!client) client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  return client;
}

exports.sendSMS = async (to, body) => {
  try {
    const msg = await getTwilio().messages.create({
      body,
      from: process.env.TWILIO_PHONE_NUMBER,
      to,
    });
    logger.info(`SMS sent to ${to}: SID ${msg.sid}`);
    return { success: true, sid: msg.sid };
  } catch (err) {
    logger.error(`SMS failed to ${to}: ${err.message}`);
    return { success: false, error: err.message };
  }
};

exports.sendOTP = async (phone, otp) => {
  return exports.sendSMS(phone,
    `🛡️ GigShield: Your OTP is ${otp}. Valid for 10 minutes. Do not share with anyone.`
  );
};

exports.sendClaimAlert = async (phone, workerName, amount, disruptionType, claimId) => {
  return exports.sendSMS(phone,
    `🛡️ GigShield Alert: Hi ${workerName}! A ${disruptionType} disruption was detected. Claim ${claimId} initiated. ₹${amount} will be credited to your UPI shortly.`
  );
};

exports.sendPayoutAlert = async (phone, workerName, amount, claimId, utr) => {
  return exports.sendSMS(phone,
    `✅ GigShield Payout: Hi ${workerName}! ₹${amount} has been credited to your UPI account for claim ${claimId}. UTR: ${utr}. Stay safe!`
  );
};

exports.sendPremiumReminder = async (phone, workerName, amount, dueDate) => {
  return exports.sendSMS(phone,
    `⏰ GigShield Reminder: Hi ${workerName}! Your weekly premium of ₹${amount} is due on ${dueDate}. Keep your coverage active. Pay via the GigShield app.`
  );
};
