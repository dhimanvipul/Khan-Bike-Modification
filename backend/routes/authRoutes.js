const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middleware/auth');
const {
  loginLimiter,
  emailOtpRequestLimiter,
  forgotOtpRequestLimiter,
  otpVerifyLimiter
} = require('../middleware/rateLimiter');
const {
  loginAdmin,
  getCurrentAdmin,
  changePassword,
  requestEmailChangeOtp,
  verifyEmailChangeOtp,
  requestForgotPasswordOtp,
  verifyForgotPasswordOtp,
  resetForgotPassword
} = require('../controllers/authController');

// @route   POST /api/auth/login
// @desc    Admin login
router.post('/login', loginLimiter, loginAdmin);

// @route   GET /api/auth/me
// @desc    Get current admin profile
router.get('/me', protectAdmin, getCurrentAdmin);

// @route   PUT /api/auth/change-password
// @desc    Update admin password & invalidate prior tokens
router.put('/change-password', protectAdmin, changePassword);

// @route   POST /api/auth/change-email/request-otp
// @desc    Send 6-digit OTP to new admin email after password confirmation
router.post('/change-email/request-otp', protectAdmin, emailOtpRequestLimiter, requestEmailChangeOtp);

// @route   POST /api/auth/change-email/verify-otp
// @desc    Verify OTP and update registered admin email
router.post('/change-email/verify-otp', protectAdmin, otpVerifyLimiter, verifyEmailChangeOtp);

// @route   POST /api/auth/forgot-password/request-otp
// @desc    Send 6-digit recovery OTP to registered admin email
router.post('/forgot-password/request-otp', forgotOtpRequestLimiter, requestForgotPasswordOtp);

// @route   POST /api/auth/forgot-password/verify-otp
// @desc    Verify recovery OTP and issue single-use reset verification token
router.post('/forgot-password/verify-otp', otpVerifyLimiter, verifyForgotPasswordOtp);

// @route   POST /api/auth/forgot-password/reset
// @desc    Reset admin password using single-use verified token
router.post('/forgot-password/reset', otpVerifyLimiter, resetForgotPassword);

module.exports = router;
