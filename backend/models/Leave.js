const mongoose = require('mongoose');

const LeaveSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: [true, 'Please provide a reason'] },
  fromDate: { type: Date, required: [true, 'Start date is required'] },
  toDate: { type: Date, required: [true, 'End date is required'] },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  appliedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Leave', LeaveSchema);