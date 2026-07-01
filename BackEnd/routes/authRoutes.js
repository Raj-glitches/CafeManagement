const express = require('express');
const router = express.Router();
const { 
  signup,
  verifySignupOtp,
  login,
  sendLoginOtp,
  verifyLoginOtp,
  getMe,
  getAllUsers, 
  deleteUser
} = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');

// Public OTP routes
router.post('/signup', signup);
router.post('/verify-signup-otp', verifySignupOtp);
router.post('/login', login);
router.post('/login-otp', sendLoginOtp); // Legacy
router.post('/verify-login-otp', verifyLoginOtp);

// Protected routes
router.get('/me', protect, getMe);

// Admin only routes
// router.post('/register', protect, adminOnly, register); // Disabled for OTP-only
router.get('/users', protect, adminOnly, getAllUsers);
router.delete('/users/:id', protect, adminOnly, deleteUser);

module.exports = router;
