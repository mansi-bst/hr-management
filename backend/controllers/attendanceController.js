const Attendance = require('../models/Attendance');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Punch In
// @route   POST /api/attendance/punch-in
// @access  Private/Employee
exports.punchIn = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existingRecord = await Attendance.findOne({
      employee: req.user.id,
      date: { $gte: today, $lt: tomorrow }
    });

    if (existingRecord && !existingRecord.punchOut) {
      return next(new ErrorResponse('Already punched in today', 400));
    }

    const attendance = await Attendance.create({
      employee: req.user.id,
      date: today,
      punchIn: new Date()
    });

    await User.findByIdAndUpdate(req.user.id, {
      isActive: true,
      lastPunchIn: new Date()
    });

    res.status(201).json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Punch Out
// @route   POST /api/attendance/punch-out
// @access  Private/Employee
exports.punchOut = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const attendance = await Attendance.findOne({
      employee: req.user.id,
      date: { $gte: today, $lt: tomorrow }
    });

    if (!attendance) {
      return next(new ErrorResponse('No punch-in record found for today', 400));
    }

    if (attendance.punchOut) {
      return next(new ErrorResponse('Already punched out today', 400));
    }

    attendance.punchOut = new Date();
    await attendance.save();

    await User.findByIdAndUpdate(req.user.id, {
      isActive: false,
      lastPunchOut: new Date()
    });

    res.status(200).json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get my attendance
// @route   GET /api/attendance/my-attendance
// @access  Private/Employee
exports.getMyAttendance = async (req, res, next) => {
  try {
    const attendance = await Attendance.find({ employee: req.user.id }).sort({ date: -1 });
    res.status(200).json({ success: true, count: attendance.length, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get today's attendance status
// @route   GET /api/attendance/today-status
// @access  Private/Employee
exports.getTodayStatus = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const attendance = await Attendance.findOne({
      employee: req.user.id,
      date: { $gte: today, $lt: tomorrow }
    });

    res.status(200).json({ 
      success: true, 
      data: {
        hasPunchedIn: !!attendance,
        hasPunchedOut: attendance?.punchOut ? true : false,
        punchInTime: attendance?.punchIn,
        punchOutTime: attendance?.punchOut
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all attendance (Admin)
// @route   GET /api/attendance
// @access  Private/Admin
exports.getAllAttendance = async (req, res, next) => {
  try {
    const attendance = await Attendance.find()
      .populate('employee', 'name email department designation isActive')
      .sort({ date: -1, punchIn: -1 });

    res.status(200).json({ success: true, count: attendance.length, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get attendance by date (Admin)
// @route   GET /api/attendance/date/:date
// @access  Private/Admin
exports.getAttendanceByDate = async (req, res, next) => {
  try {
    const date = new Date(req.params.date);
    date.setHours(0, 0, 0, 0);
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const attendance = await Attendance.find({
      date: { $gte: date, $lt: nextDate }
    }).populate('employee', 'name email department designation isActive');

    res.status(200).json({ success: true, count: attendance.length, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};