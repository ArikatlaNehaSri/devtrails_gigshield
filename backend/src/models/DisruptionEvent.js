const mongoose = require('mongoose');

const disruptionEventSchema = new mongoose.Schema({
  city:         { type: String, required: true },
  type:         { type: String, required: true },
  value:        { type: String, required: true },
  severity:     { type: String, enum: ['LOW','MEDIUM','HIGH','CRITICAL'] },
  apiSource:    { type: String },
  rawData:      { type: Object },
  triggeredAt:  { type: Date, default: Date.now },
  resolved:     { type: Boolean, default: false },
  resolvedAt:   { type: Date },
  claimsTriggered: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Claim' }],
}, { timestamps: true });

module.exports = mongoose.model('DisruptionEvent', disruptionEventSchema);
