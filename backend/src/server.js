require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const routes    = require('./routes/index');
const { startDisruptionPolling } = require('./services/cronJobs');
const logger    = require('./utils/logger');

const app = express();

// ── Security middleware ────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: [
    process.env.WORKER_FRONTEND_URL || 'http://localhost:3000',
    process.env.ADMIN_FRONTEND_URL  || 'http://localhost:3001',
  ],
  credentials: true,
}));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: 'Too many requests' }));

// ── Body parsing ───────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// ── Routes ─────────────────────────────────────────────────
app.use('/api', routes);

// ── Health check ───────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'GigShield API', timestamp: new Date() }));

// ── 404 handler ─────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ── Global error handler ──────────────────────────────────
app.use((err, req, res, next) => {
  logger.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
});

// ── Start ──────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    logger.info(`🚀 GigShield API running on port ${PORT}`);
    // Start cron jobs only in production or when explicitly enabled
    if (process.env.NODE_ENV === 'production' || process.env.ENABLE_CRON === 'true') {
      startDisruptionPolling();
    }
  });
});

module.exports = app;
