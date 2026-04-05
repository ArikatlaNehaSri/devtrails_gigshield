// src/routes/index.js
const express = require('express');
const router = express.Router();

const authC    = require('../controllers/authController');
const adminC   = require('../controllers/adminAuthController');
const policyC  = require('../controllers/policyController');
const claimC   = require('../controllers/claimController');
const analyticsC = require('../controllers/analyticsController');
const { protectWorker, protectAdmin } = require('../middleware/auth');
const weatherSvc = require('../services/weatherService');

// ── Worker Auth ────────────────────────────────────────────
router.post('/auth/worker/register', authC.register);
router.post('/auth/worker/login',    authC.login);
router.get ('/auth/worker/me',       protectWorker, authC.getMe);

// ── Admin Auth ─────────────────────────────────────────────
router.post('/admin/auth/login', adminC.login);
router.get ('/admin/auth/me',    protectAdmin, adminC.getMe);

// ── Policy (Worker) ────────────────────────────────────────
router.get ('/policy/plans',     policyC.getPlans);
router.post('/policy/activate',  protectWorker, policyC.activatePolicy);
router.get ('/policy/my',        protectWorker, policyC.getMyPolicy);
router.put ('/policy/upi',       protectWorker, policyC.updateUPI);

// ── Claims (Worker) ────────────────────────────────────────
router.get('/claims/my',      protectWorker, claimC.getMyClaims);
router.get('/claims/my/:id',  protectWorker, claimC.getClaimById);

// ── Admin: Workers ─────────────────────────────────────────
router.get('/admin/workers',          protectAdmin, analyticsC.getAllWorkers);
router.put('/admin/workers/:id/suspend', protectAdmin, analyticsC.suspendWorker);

// ── Admin: Claims ──────────────────────────────────────────
router.get ('/admin/claims',           protectAdmin, claimC.getAllClaims);
router.post('/admin/claims/:id/approve', protectAdmin, claimC.approveClaim);
router.post('/admin/claims/:id/reject',  protectAdmin, claimC.rejectClaim);
router.post('/admin/trigger',            protectAdmin, claimC.triggerDisruption);

// ── Admin: Analytics ───────────────────────────────────────
router.get('/admin/analytics/overview', protectAdmin, analyticsC.getOverview);
router.get('/admin/analytics/weekly',   protectAdmin, analyticsC.getWeeklyTrend);
router.get('/admin/analytics/cities',   protectAdmin, analyticsC.getCityStats);

// ── Live Weather (public helper) ───────────────────────────
router.get('/weather/:city', async (req, res) => {
  try {
    const [weather, aqi] = await Promise.allSettled([
      weatherSvc.fetchWeather(req.params.city),
      weatherSvc.fetchAQI(req.params.city),
    ]);
    res.json({
      success: true,
      weather: weather.status === 'fulfilled' ? weather.value : null,
      aqi:     aqi.status     === 'fulfilled' ? aqi.value     : null,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
