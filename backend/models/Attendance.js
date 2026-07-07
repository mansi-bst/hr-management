const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  punchIn: { type: Date, required: true },
  punchOut: { type: Date, default: null },
  status: { type: String, enum: ['present', 'absent', 'half-day'], default: 'present' },
  createdAt: { type: Date, default: Date.now }
});

// Compound index to ensure one record per employee per day
AttendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);