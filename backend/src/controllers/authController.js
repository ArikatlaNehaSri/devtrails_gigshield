const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { calculateRiskScore, recommendPlan } = require('../services/riskEngine');
const { sendOTP } = require('../services/smsService');
const logger = require('../utils/logger');

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// POST /api/auth/worker/register
exports.register = async (req, res) => {
  try {
    const { name, phone, aadhaarLast4, password, platform, city, zone, hoursPerDay, weeklyEarning } = req.body;

    const exists = await User.findOne({ phone });
    if (exists) return res.status(400).json({ success: false, message: 'Phone number already registered' });

    const riskScore = calculateRiskScore({ city, platform, zone, hoursPerDay, weeklyEarning: Number(weeklyEarning) });
    const recommendedPlan = recommendPlan(riskScore);

    const user = await User.create({
      name, phone, aadhaarLast4, password,
      platform, city, zone, hoursPerDay,
      weeklyEarning: Number(weeklyEarning),
      riskScore, plan: recommendedPlan, status: 'pending',
    });

    const token = signToken(user._id, 'worker');
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id, name: user.name, phone: user.phone,
        riskScore, recommendedPlan, status: user.status,
      },
    });
  } catch (err) {
    logger.error('Register error: ' + err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/worker/login
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;
    const user = await User.findOne({ phone }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = signToken(user._id, 'worker');
    res.json({
      success: true, token,
      user: {
        id: user._id, name: user.name, phone: user.phone,
        city: user.city, platform: user.platform,
        plan: user.plan, policyActive: user.policyActive,
        policyId: user.policyId, riskScore: user.riskScore,
        status: user.status, upiId: user.upiId,
        weeklyEarning: user.weeklyEarning,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/auth/worker/me
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
