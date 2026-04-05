require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const logger = require('./logger');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  logger.info('Connected to MongoDB for seeding...');

  const existing = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
  if (existing) {
    logger.info('Admin already exists. Skipping seed.');
    process.exit(0);
  }

  await Admin.create({
    name:     'GigShield Admin',
    email:    process.env.ADMIN_EMAIL    || 'admin@gigshield.in',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456',
  });

  logger.info(`✅ Admin seeded: ${process.env.ADMIN_EMAIL}`);
  process.exit(0);
}

seed().catch(err => { logger.error(err.message); process.exit(1); });
