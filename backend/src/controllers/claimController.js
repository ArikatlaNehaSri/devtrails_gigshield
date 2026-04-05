const Claim = require('../models/Claim');
const User = require('../models/User');
const { processDisruptionEvent } = require('../services/claimProcessor');
const { sendUPIPayout } = require('../services/payoutService');
const { sendPayoutAlert } = require('../services/smsService');
const logger = require('../utils/logger');

// GET /api/claims/my  — worker's own claims
exports.getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ worker: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, claims });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/claims/my/:id
exports.getClaimById = async (req, res) => {
  try {
    const claim = await Claim.findOne({ _id: req.params.id, worker: req.user._id });
    if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });
    res.json({ success: true, claim });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── ADMIN routes ────────────────────────────────────────────────────────────

// GET /api/admin/claims
exports.getAllClaims = async (req, res) => {
  try {
    const { status, city, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (city)   filter.city   = city;

    const [claims, total] = await Promise.all([
      Claim.find(filter)
        .populate('worker', 'name phone platform city plan')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Claim.countDocuments(filter),
    ]);

    res.json({ success: true, claims, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/claims/:id/approve  — manual approval + payout
exports.approveClaim = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id).populate('worker');
    if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });
    if (claim.status === 'paid') return res.status(400).json({ success: false, message: 'Already paid' });

    claim.status = 'approved';
    claim.reviewedBy = req.admin._id;
    claim.reviewNote = req.body.note || 'Manually approved';
    await claim.save();

    // Trigger payout
    if (claim.worker.upiId) {
      try {
        const payout = await sendUPIPayout({
          upiId: claim.worker.upiId,
          amount: claim.payoutAmount,
          claimId: claim.claimId,
          workerName: claim.worker.name,
        });
        claim.status = 'paid';
        claim.payoutTxnId = payout.payoutId;
        claim.payoutUtr = payout.utr;
        claim.paidAt = new Date();
        await claim.save();

        if (claim.worker.phone) {
          await sendPayoutAlert(claim.worker.phone, claim.worker.name, claim.payoutAmount, claim.claimId, payout.utr);
        }
      } catch (payoutErr) {
        claim.status = 'failed';
        await claim.save();
        return res.status(500).json({ success: false, message: 'Claim approved but payout failed: ' + payoutErr.message });
      }
    }

    res.json({ success: true, message: 'Claim approved and payout initiated', claim });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/claims/:id/reject
exports.rejectClaim = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });

    claim.status = 'rejected';
    claim.rejectionReason = req.body.reason || 'Rejected by admin';
    claim.reviewedBy = req.admin._id;
    await claim.save();

    res.json({ success: true, message: 'Claim rejected', claim });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/trigger  — manual disruption trigger
exports.triggerDisruption = async (req, res) => {
  try {
    const { city, type, value, severity } = req.body;
    logger.info(`Admin manually triggered: ${type} in ${city}`);
    const claims = await processDisruptionEvent({ city, type, value, severity, raw: { source: 'admin_manual' } });
    res.json({ success: true, message: `${claims.length} claim(s) processed`, claimsCount: claims.length, claims });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
