const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    success: false,
    message: 'Too many login attempts from this IP, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

const submissionLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 30,
  message: {
    success: false,
    message: 'Submission limit reached, please try again shortly'
  },
  standardHeaders: true,
  legacyHeaders: false
});

const createOtpRequestLimiter = (maxRequests = 10) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    message: {
      success: false,
      message: 'Too many OTP requests. Please wait 15 minutes before requesting another verification code.'
    },
    standardHeaders: true,
    legacyHeaders: false
  });

const emailOtpRequestLimiter = createOtpRequestLimiter(10);
const forgotOtpRequestLimiter = createOtpRequestLimiter(10);

const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Too many verification attempts. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  loginLimiter,
  submissionLimiter,
  emailOtpRequestLimiter,
  forgotOtpRequestLimiter,
  otpVerifyLimiter
};
