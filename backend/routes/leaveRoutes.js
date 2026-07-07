const express = require('express');
const { 
  applyLeave, 
  getMyLeaves, 
  getAllLeaves, 
  updateLeaveStatus,
  getEmployeeStats 
} = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

const router = express.Router();

// Protect all routes
router.use(protect);

// Employee routes
router.post(
  '/', 
  [
    body('reason').trim().notEmpty().withMessage('Reason is required'),
    body('fromDate').notEmpty().withMessage('Start date is required'),
    body('toDate').notEmpty().withMessage('End date is required')
  ],
  authorize('employee'), 
  applyLeave
);
router.get('/my-leaves', authorize('employee'), getMyLeaves);
router.get('/employee-stats', authorize('employee'), getEmployeeStats);

// Admin routes
router.get('/', authorize('admin'), getAllLeaves);
router.put('/:id', authorize('admin'), updateLeaveStatus);

module.exports = router;