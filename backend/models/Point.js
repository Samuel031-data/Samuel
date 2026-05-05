const mongoose = require('mongoose');

const pointSchema = new mongoose.Schema({
  leader_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true },
  reason: { type: String, required: true },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Point', pointSchema);