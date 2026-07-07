const express = require('express');
const { 
  punchIn, 
  punchOut, 
  getMyAttendance, 
  getTodayStatus,
  getAllAttendance,
  getAttendanceByDate
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all routes
router.use(protect);

// Employee routes
router.post('/punch-in', authorize('employee'), punchIn);
router.post('/punch-out', authorize('employee'), punchOut);
router.get('/my-attendance', authorize('employee'), getMyAttendance);
router.get('/today-status', authorize('employee'), getTodayStatus);

// Admin routes
router.get('/', authorize('admin'), getAllAttendance);
router.get('/date/:date', authorize('admin'), getAttendanceByDate);

module.exports = router;