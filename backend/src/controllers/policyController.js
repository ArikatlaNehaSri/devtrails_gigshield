const User = require('../models/User');
const Premium = require('../models/Premium');
const { WEEKLY_PLANS } = require('../services/riskEngine');
const logger = require('../utils/logger');

// POST /api/policy/activate
exports.activatePolicy = async (req, res) => {
  try {
    const { plan, upiId } = req.body;
    const user = req.user;

    if (!WEEKLY_PLANS[plan])
      return res.status(400).json({ success: false, message: 'Invalid plan' });

    const policyId = user.generatePolicyId();
    const now = new Date();
    const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    user.plan = plan;
    user.upiId = upiId;
    user.policyId = policyId;
    user.policyActive = true;
    user.policyStart = now;
    user.status = 'active';
    user.lastPremiumPaid = now;
    user.premiumDueDate = weekEnd;
    await user.save();

    // Record first premium
    await Premium.create({
      worker: user._id,
      amount: WEEKLY_PLANS[plan].weeklyPremium,
      plan,
      weekStart: now,
      weekEnd,
      status: 'paid',
      paidAt: now,
    });

    res.json({
      success: true,
      message: 'Policy activated successfully',
      policy: {
        policyId, plan, upiId,
        weeklyPremium: WEEKLY_PLANS[plan].weeklyPremium,
        maxWeeklyPayout: WEEKLY_PLANS[plan].maxWeeklyPayout,
        activatedAt: now,
        nextPremiumDue: weekEnd,
      },
    });
  } catch (err) {
    logger.error('Policy activation error: ' + err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/policy/my
exports.getMyPolicy = async (req, res) => {
  try {
    const user = req.user;
    if (!user.policyActive)
      return res.json({ success: true, policy: null, message: 'No active policy' });

    const planData = WEEKLY_PLANS[user.plan];
    const premiums = await Premium.find({ worker: user._id }).sort({ createdAt: -1 }).limit(10);

    res.json({
      success: true,
      policy: {
        policyId: user.policyId,
        plan: user.plan,
        planName: { basic: 'Shield Basic', plus: 'Shield Plus', pro: 'Shield Pro' }[user.plan],
        upiId: user.upiId,
        weeklyPremium: planData.weeklyPremium,
        maxWeeklyPayout: planData.maxWeeklyPayout,
        triggers: planData.triggers,
        policyStart: user.policyStart,
        nextPremiumDue: user.premiumDueDate,
        status: user.status,
        riskScore: user.riskScore,
      },
      premiumHistory: premiums,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/policy/upi
exports.updateUPI = async (req, res) => {
  try {
    const { upiId } = req.body;
    req.user.upiId = upiId;
    await req.user.save();
    res.json({ success: true, message: 'UPI updated', upiId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/policy/plans
exports.getPlans = async (req, res) => {
  res.json({
    success: true,
    plans: Object.entries(WEEKLY_PLANS).map(([id, p]) => ({ id, ...p })),
  });
};
