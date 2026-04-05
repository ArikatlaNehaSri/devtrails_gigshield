const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Identity
  name:        { type: String, required: true, trim: true },
  phone:       { type: String, required: true, unique: true, trim: true },
  email:       { type: String, trim: true, lowercase: true },
  aadhaarLast4:{ type: String, required: true, length: 4 },
  upiId:       { type: String, trim: true },
  password:    { type: String, required: true, select: false },

  // Work profile
  platform:    { type: String, required: true, enum: ['Zomato','Swiggy','Zepto','Amazon','Dunzo','Blinkit','BigBasket'] },
  city:        { type: String, required: true },
  zone:        { type: String, required: true },
  hoursPerDay: { type: String, required: true },
  weeklyEarning:{ type: Number, required: true },

  // Insurance
  plan:        { type: String, enum: ['basic','plus','pro'], default: null },
  policyId:    { type: String, unique: true, sparse: true },
  policyActive:{ type: Boolean, default: false },
  policyStart: { type: Date },

  // AI profile
  riskScore:   { type: Number, default: 0 },

  // Status
  status:      { type: String, enum: ['pending','active','suspended'], default: 'pending' },
  role:        { type: String, default: 'worker' },

  // Premium tracking
  lastPremiumPaid: { type: Date },
  premiumDueDate:  { type: Date },

  // OTP
  otp:         { type: String, select: false },
  otpExpiry:   { type: Date,   select: false },

}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Generate policy ID
userSchema.methods.generatePolicyId = function() {
  const prefix = 'GS';
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${year}-${random}`;
};

module.exports = mongoose.model('User', userSchema);
