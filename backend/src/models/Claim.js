const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  claimId:      { type: String, required: true, unique: true },
  worker:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // Disruption details
  disruptionType: { type: String, required: true,
    enum: ['rain','flood','heat','aqi','cyclone','hail','strike','curfew','zone'] },
  disruptionValue:{ type: String, required: true },  // e.g. "AQI 318"
  city:           { type: String, required: true },
  disruptionStart:{ type: Date },
  disruptionEnd:  { type: Date },

  // Claim financials
  weeklyEarning:  { type: Number, required: true },
  hoursLost:      { type: Number, required: true },
  payoutAmount:   { type: Number, required: true },
  planAtClaim:    { type: String, required: true },

  // Trigger
  triggerType:    { type: String, enum: ['automatic','manual'], default: 'automatic' },
  apiDataSnapshot:{ type: Object },  // raw API response that triggered the claim

  // Payout
  status:         { type: String, enum: ['initiated','fraud_check','approved','rejected','paid','failed'], default: 'initiated' },
  fraudScore:     { type: Number, default: 0 },
  fraudFlags:     [{ type: String }],
  payoutTxnId:    { type: String },
  payoutUtr:      { type: String },
  upiId:          { type: String },
  paidAt:         { type: Date },

  // Admin
  reviewedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  reviewNote:     { type: String },
  rejectionReason:{ type: String },

}, { timestamps: true });

// Auto-generate claim ID
claimSchema.pre('save', function(next) {
  if (!this.claimId) {
    const year = new Date().getFullYear();
    const seq = Math.floor(Math.random() * 900000 + 100000);
    this.claimId = `CLM-${year}-${seq}`;
  }
  next();
});

module.exports = mongoose.model('Claim', claimSchema);
