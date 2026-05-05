const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  date: { type: Date, required: true, default: Date.now },
  member_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Present', 'Absent', 'Excused'], required: true }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);