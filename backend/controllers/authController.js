const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const { validationResult } = require('express-validator');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {

  // Validation errors
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  const {
    name,
    email,
    password,
    role,
    department,
    designation,
    salary
  } = req.body;

  try {

    // Check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'employee',
      department: department || 'General',
      designation: designation || 'Staff',
      salary: salary || 0
    });

    // Send token
    sendTokenResponse(user, 201, res);

  } catch (error) {

    console.error('Register Error:', error);

    res.status(500).json({
      success: false,
      error: error.message || 'Server Error'
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {

  // Validation errors
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  const { email, password } = req.body;

  // Check email/password
  if (!email || !password) {
    return next(
      new ErrorResponse(
        'Please provide an email and password',
        400
      )
    );
  }

  try {

    // Find user
    const user = await User.findOne({ email }).select('+password');

    // Check user
    if (!user) {
      return next(
        new ErrorResponse('Invalid credentials', 401)
      );
    }

    // Match password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return next(
        new ErrorResponse('Invalid credentials', 401)
      );
    }

    // Send token
    sendTokenResponse(user, 200, res);

  } catch (error) {

    console.error('Login Error:', error);

    res.status(500).json({
      success: false,
      error: error.message || 'Server Error'
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {

  try {

    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {

    console.error('GetMe Error:', error);

    res.status(500).json({
      success: false,
      error: error.message || 'Server Error'
    });
  }
};

// Helper function
const sendTokenResponse = (user, statusCode, res) => {

  const token = user.getSignedJwtToken();

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};