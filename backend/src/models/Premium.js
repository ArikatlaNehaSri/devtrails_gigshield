const mongoose = require('mongoose');

const premiumSchema = new mongoose.Schema({
  worker:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:    { type: Number, required: true },
  plan:      { type: String, required: true },
  weekStart: { type: Date,   required: true },
  weekEnd:   { type: Date,   required: true },
  status:    { type: String, enum: ['pending','paid','failed'], default: 'pending' },
  txnId:     { type: String },
  paidAt:    { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Premium', premiumSchema);
