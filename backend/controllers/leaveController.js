const Leave = require('../models/Leave');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Apply for leave
// @route   POST /api/leaves
// @access  Private/Employee
exports.applyLeave = async (req, res, next) => {
  try {
    req.body.employee = req.user.id;
    const leave = await Leave.create(req.body);
    res.status(201).json({ success: true, data: leave });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get my leaves
// @route   GET /api/leaves/my-leaves
// @access  Private/Employee
exports.getMyLeaves = async (req, res, next) => {
  try {
    const leaves = await Leave.find({ employee: req.user.id }).sort({ appliedAt: -1 });
    res.status(200).json({ success: true, count: leaves.length, data: leaves });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all leaves (Admin)
// @route   GET /api/leaves
// @access  Private/Admin
exports.getAllLeaves = async (req, res, next) => {
  try {
    const leaves = await Leave.find()
      .populate('employee', 'name email department')
      .sort({ appliedAt: -1 });
    res.status(200).json({ success: true, count: leaves.length, data: leaves });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update leave status (Admin)
// @route   PUT /api/leaves/:id
// @access  Private/Admin
exports.updateLeaveStatus = async (req, res, next) => {
  try {
    let leave = await Leave.findById(req.params.id);
    if (!leave) return next(new ErrorResponse(`Leave not found with id ${req.params.id}`, 404));

    leave.status = req.body.status;
    leave.updatedAt = Date.now();
    await leave.save();

    res.status(200).json({ success: true, data: leave });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get employee stats (Employee)
// @route   GET /api/leaves/employee-stats
// @access  Private/Employee
exports.getEmployeeStats = async (req, res, next) => {
  try {
    const total = await Leave.countDocuments({ employee: req.user.id });
    const pending = await Leave.countDocuments({ employee: req.user.id, status: 'pending' });
    const approved = await Leave.countDocuments({ employee: req.user.id, status: 'approved' });
    const rejected = await Leave.countDocuments({ employee: req.user.id, status: 'rejected' });

    res.status(200).json({ success: true, data: { total, pending, approved, rejected } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};