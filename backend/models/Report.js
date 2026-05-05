const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  leader_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  date: { type: Date, required: true, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);