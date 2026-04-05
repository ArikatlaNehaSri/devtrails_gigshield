const User = require('../models/User');
const Claim = require('../models/Claim');
const Premium = require('../models/Premium');
const DisruptionEvent = require('../models/DisruptionEvent');

// GET /api/admin/analytics/overview
exports.getOverview = async (req, res) => {
  try {
    const [
      totalWorkers, activeWorkers, totalClaims, paidClaims,
      totalPremiumAgg, totalPayoutAgg, recentDisruptions,
    ] = await Promise.all([
      User.countDocuments({ role: 'worker' }),
      User.countDocuments({ status: 'active' }),
      Claim.countDocuments(),
      Claim.countDocuments({ status: 'paid' }),
      Premium.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Claim.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$payoutAmount' } } }]),
      DisruptionEvent.find().sort({ createdAt: -1 }).limit(10),
    ]);

    const totalPremium = totalPremiumAgg[0]?.total || 0;
    const totalPayout  = totalPayoutAgg[0]?.total  || 0;

    res.json({
      success: true,
      data: {
        totalWorkers, activeWorkers,
        totalClaims, paidClaims,
        pendingClaims:   await Claim.countDocuments({ status: { $in: ['initiated','approved','fraud_check'] } }),
        flaggedClaims:   await Claim.countDocuments({ fraudScore: { $gte: 70 } }),
        totalPremium, totalPayout,
        lossRatio: totalPremium > 0 ? +((totalPayout / totalPremium) * 100).toFixed(1) : 0,
        recentDisruptions,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/analytics/weekly
exports.getWeeklyTrend = async (req, res) => {
  try {
    const weeks = [];
    for (let i = 7; i >= 0; i--) {
      const start = new Date();
      start.setDate(start.getDate() - i * 7);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);

      const [premiums, payouts, claims] = await Promise.all([
        Premium.aggregate([{ $match: { status: 'paid', createdAt: { $gte: start, $lt: end } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
        Claim.aggregate([{ $match: { status: 'paid', paidAt: { $gte: start, $lt: end } } }, { $group: { _id: null, total: { $sum: '$payoutAmount' } } }]),
        Claim.countDocuments({ createdAt: { $gte: start, $lt: end } }),
      ]);

      weeks.push({
        week: `W${8 - i} ${start.toLocaleString('default', { month: 'short' })}`,
        premium: premiums[0]?.total || 0,
        payout:  payouts[0]?.total  || 0,
        claims,
      });
    }
    res.json({ success: true, data: weeks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/analytics/cities
exports.getCityStats = async (req, res) => {
  try {
    const cityStats = await User.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$city', workers: { $sum: 1 }, avgRisk: { $avg: '$riskScore' } } },
      { $sort: { workers: -1 } },
    ]);
    res.json({ success: true, data: cityStats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/workers
exports.getAllWorkers = async (req, res) => {
  try {
    const { status, city, page = 1, limit = 20 } = req.query;
    const filter = { role: 'worker' };
    if (status) filter.status = status;
    if (city)   filter.city   = city;

    const [workers, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
      User.countDocuments(filter),
    ]);
    res.json({ success: true, workers, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/workers/:id/suspend
exports.suspendWorker = async (req, res) => {
  try {
    const worker = await User.findByIdAndUpdate(req.params.id, { status: 'suspended', policyActive: false }, { new: true });
    res.json({ success: true, worker });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
