const express = require('express');
const { 
  getUsers, 
  getUser, 
  createUser,
  updateUser, 
  deleteUser, 
  getAdminStats 
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all routes
router.use(protect);

// Admin routes
router.get('/', authorize('admin'), getUsers);
router.get('/stats', authorize('admin'), getAdminStats);
router.get('/:id', authorize('admin'), getUser);
router.post('/', authorize('admin'), createUser);
router.put('/:id', authorize('admin'), updateUser);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;