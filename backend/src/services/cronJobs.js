const cron = require('node-cron');
const { evaluateDisruptions } = require('./weatherService');
const { processDisruptionEvent } = require('./claimProcessor');
const logger = require('../utils/logger');

const CITIES = ['Delhi', 'Mumbai', 'Chennai', 'Bangalore', 'Hyderabad', 'Kolkata', 'Ahmedabad'];

/**
 * Poll all cities for disruptions every 5 minutes
 */
exports.startDisruptionPolling = () => {
  logger.info('🔄 Starting disruption polling cron job (every 5 minutes)');

  cron.schedule('*/5 * * * *', async () => {
    logger.info(`[CRON] Running disruption check for ${CITIES.length} cities`);

    for (const city of CITIES) {
      try {
        const disruptions = await evaluateDisruptions(city);

        for (const disruption of disruptions) {
          logger.info(`[CRON] Disruption detected: ${disruption.type} in ${disruption.city} → ${disruption.value}`);
          await processDisruptionEvent(disruption);
        }
      } catch (err) {
        logger.error(`[CRON] Error processing ${city}: ${err.message}`);
      }
    }
  });

  // Also check premium dues every day at 9 AM
  cron.schedule('0 9 * * *', async () => {
    logger.info('[CRON] Running daily premium due reminders');
    await checkPremiumDues();
  });
};

async function checkPremiumDues() {
  const User = require('../models/User');
  const { sendPremiumReminder } = require('./smsService');
  const { WEEKLY_PLANS } = require('./riskEngine');

  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const workers = await User.find({
    policyActive: true,
    premiumDueDate: { $lte: tomorrow },
  });

  for (const w of workers) {
    const plan = WEEKLY_PLANS[w.plan];
    if (plan && w.phone) {
      await sendPremiumReminder(
        w.phone, w.name, plan.weeklyPremium,
        new Date(w.premiumDueDate).toLocaleDateString('en-IN')
      );
    }
  }
}
