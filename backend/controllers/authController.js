const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const AdminOtp = require('../models/AdminOtp');
const emailService = require('../services/emailService');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const RESET_TOKEN_TTL_MS = 10 * 60 * 1000; // 10 minutes after OTP verification
const OTP_CLEANUP_BUFFER_MS = 20 * 60 * 1000; // TTL buffer after expiration
const MAX_OTP_ATTEMPTS = 5;

// Uniform per-(IP + purpose + email) cooldown tracker so non-existent emails cannot be distinguished by timing/response
const uniformCooldownMap = new Map();

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'kbm_secure_jwt_secret_token_key_2026_super_bike';

const generateToken = (admin) => {
  return jwt.sign(
    {
      id: admin._id,
      tokenVersion: admin.tokenVersion || 0
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

const formatAdminResponse = (admin) => ({
  id: admin._id,
  name: admin.name,
  email: admin.email,
  role: admin.role
});

const generateNumericOtp = () => crypto.randomInt(100000, 1000000).toString();

const hashOtp = (otp, salt) =>
  crypto
    .createHmac('sha256', getJwtSecret())
    .update(`${salt}:${otp}`)
    .digest('hex');

const verifyOtpHash = (candidateOtp, salt, storedHash) => {
  if (!candidateOtp || !salt || !storedHash) return false;
  const computed = hashOtp(candidateOtp, salt);
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const hashVerificationToken = (token) =>
  crypto
    .createHmac('sha256', getJwtSecret())
    .update(`verify:${token}`)
    .digest('hex');

const checkAndTouchCooldown = (key) => {
  const now = Date.now();
  // Opportunistic prune to keep map bounded
  if (uniformCooldownMap.size > 500) {
    for (const [k, exp] of uniformCooldownMap.entries()) {
      if (exp <= now) uniformCooldownMap.delete(k);
    }
  }
  const until = uniformCooldownMap.get(key) || 0;
  if (until > now) {
    return Math.ceil((until - now) / 1000);
  }
  return 0;
};

const setCooldown = (key) => {
  uniformCooldownMap.set(key, Date.now() + RESEND_COOLDOWN_MS);
};

// @desc Admin Login
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    if (!admin.isActive) {
      return res.status(403).json({ success: false, message: 'Admin account has been deactivated' });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const token = generateToken(admin);

    return res.json({
      success: true,
      token,
      admin: formatAdminResponse(admin)
    });
  } catch (error) {
    console.error('[Admin Login Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Internal server error during login' });
  }
};

// @desc Get Current Admin Profile
exports.getCurrentAdmin = async (req, res) => {
  return res.json({
    success: true,
    admin: req.admin
  });
};

// @desc Change Authenticated Admin Password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new password' });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin account not found' });
    }

    const isMatch = await admin.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password does not match' });
    }

    admin.password = newPassword;
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();

    const token = generateToken(admin);

    return res.json({
      success: true,
      message: 'Password updated successfully',
      token,
      admin: formatAdminResponse(admin)
    });
  } catch (error) {
    console.error('[Change Password Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Could not update password' });
  }
};

// @desc Request 6-digit OTP to change Admin Email
exports.requestEmailChangeOtp = async (req, res) => {
  let createdOtpId = null;
  try {
    const { newEmail, currentPassword } = req.body || {};
    const normalizedNewEmail = String(newEmail || '').toLowerCase().trim();

    if (!normalizedNewEmail || !EMAIL_REGEX.test(normalizedNewEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid new email address.' });
    }

    if (!currentPassword) {
      return res.status(400).json({ success: false, message: 'Current password is required to change email.' });
    }

    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }

    const passwordValid = await admin.matchPassword(currentPassword);
    if (!passwordValid) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    if (normalizedNewEmail === admin.email) {
      return res.status(400).json({ success: false, message: 'New email must be different from your current email.' });
    }

    const duplicate = await Admin.findOne({
      email: normalizedNewEmail,
      _id: { $ne: admin._id }
    }).select('_id');
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'This email address is already registered to another admin account.'
      });
    }

    // Enforce 60-second resend cooldown per admin account
    const now = new Date();
    const latestOtp = await AdminOtp.findOne({
      admin: admin._id,
      purpose: 'EMAIL_CHANGE',
      used: false,
      resendAvailableAt: { $gt: now }
    }).sort({ createdAt: -1 });

    if (latestOtp) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((latestOtp.resendAvailableAt.getTime() - now.getTime()) / 1000)
      );
      return res.status(429).json({
        success: false,
        message: `Please wait ${retryAfterSeconds} seconds before requesting another OTP.`,
        retryAfterSeconds
      });
    }

    if (!emailService.isEmailConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Email delivery is not configured yet. Please configure SMTP settings on the server.'
      });
    }

    // Burn any earlier unused EMAIL_CHANGE OTPs for this admin
    await AdminOtp.updateMany(
      { admin: admin._id, purpose: 'EMAIL_CHANGE', used: false },
      { $set: { used: true } }
    );

    const otp = generateNumericOtp();
    const salt = crypto.randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
    const resendAvailableAt = new Date(Date.now() + RESEND_COOLDOWN_MS);
    const cleanupAt = new Date(Date.now() + OTP_EXPIRY_MS + OTP_CLEANUP_BUFFER_MS);

    const record = await AdminOtp.create({
      admin: admin._id,
      purpose: 'EMAIL_CHANGE',
      targetEmail: normalizedNewEmail,
      otpHash: hashOtp(otp, salt),
      otpSalt: salt,
      maxAttempts: MAX_OTP_ATTEMPTS,
      expiresAt,
      resendAvailableAt,
      cleanupAt
    });
    createdOtpId = record._id;

    await emailService.sendOtpEmail({
      toEmail: normalizedNewEmail,
      adminName: admin.name,
      otp,
      purpose: 'EMAIL_CHANGE',
      expiryMinutes: 5
    });

    return res.json({
      success: true,
      message: `A 6-digit verification OTP has been sent to ${normalizedNewEmail}.`,
      expiresInSeconds: 300,
      resendCooldownSeconds: 60
    });
  } catch (error) {
    if (createdOtpId) {
      await AdminOtp.deleteOne({ _id: createdOtpId }).catch(() => {});
    }
    console.error('[Change Email Request OTP Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to send OTP email right now. Please try again shortly.'
    });
  }
};

// @desc Verify 6-digit OTP and update Admin Email
exports.verifyEmailChangeOtp = async (req, res) => {
  try {
    const { newEmail, otp } = req.body || {};
    const normalizedNewEmail = String(newEmail || '').toLowerCase().trim();
    const normalizedOtp = String(otp || '').trim();

    if (!normalizedNewEmail || !EMAIL_REGEX.test(normalizedNewEmail)) {
      return res.status(400).json({ success: false, message: 'Valid new email address is required.' });
    }

    if (!/^\d{6}$/.test(normalizedOtp)) {
      return res.status(400).json({ success: false, message: 'Please enter the 6-digit OTP.' });
    }

    const record = await AdminOtp.findOne({
      admin: req.admin._id,
      purpose: 'EMAIL_CHANGE',
      targetEmail: normalizedNewEmail,
      used: false
    }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: 'No active OTP found for this email. Please request a new code.'
      });
    }

    if (Date.now() > record.expiresAt.getTime()) {
      record.used = true;
      await record.save();
      return res.status(400).json({
        success: false,
        message: 'Verification OTP has expired. Please request a new code.'
      });
    }

    if (record.attempts >= record.maxAttempts) {
      record.used = true;
      await record.save();
      return res.status(429).json({
        success: false,
        message: 'Maximum OTP verification attempts exceeded. Please request a new OTP.'
      });
    }

    const isMatch = verifyOtpHash(normalizedOtp, record.otpSalt, record.otpHash);
    if (!isMatch) {
      record.attempts += 1;
      if (record.attempts >= record.maxAttempts) {
        record.used = true;
      }
      await record.save();
      const remaining = Math.max(0, record.maxAttempts - record.attempts);
      return res.status(400).json({
        success: false,
        message:
          remaining > 0
            ? `Invalid OTP code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
            : 'Maximum OTP attempts reached. Please request a new OTP.'
      });
    }

    const duplicate = await Admin.findOne({
      email: normalizedNewEmail,
      _id: { $ne: req.admin._id }
    }).select('_id');
    if (duplicate) {
      record.used = true;
      await record.save();
      return res.status(409).json({
        success: false,
        message: 'This email address is already in use by another account.'
      });
    }

    const admin = await Admin.findById(req.admin._id);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }

    record.used = true;
    record.verifiedAt = new Date();
    await record.save();

    admin.email = normalizedNewEmail;
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();

    // Burn any remaining EMAIL_CHANGE OTPs for safety
    await AdminOtp.updateMany(
      { admin: admin._id, purpose: 'EMAIL_CHANGE', used: false },
      { $set: { used: true } }
    );

    const freshToken = generateToken(admin);

    return res.json({
      success: true,
      message: 'Admin email updated successfully. Use your new email for future logins.',
      token: freshToken,
      admin: formatAdminResponse(admin)
    });
  } catch (error) {
    console.error('[Change Email Verify Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Could not verify OTP and update email.' });
  }
};

// @desc Step 1 (Public): Request 6-digit OTP for Forgot Password
exports.requestForgotPasswordOtp = async (req, res) => {
  let createdOtpId = null;
  try {
    const { email } = req.body || {};
    const normalizedEmail = String(email || '').toLowerCase().trim();

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    if (!emailService.isEmailConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Email delivery is not configured yet. Please configure SMTP settings on the server.'
      });
    }

    const cooldownKey = `fp:${req.ip || 'ip'}:${normalizedEmail}`;
    const waitSeconds = checkAndTouchCooldown(cooldownKey);
    if (waitSeconds > 0) {
      return res.status(429).json({
        success: false,
        message: `Please wait ${waitSeconds} seconds before requesting another OTP.`,
        retryAfterSeconds: waitSeconds
      });
    }

    // Set uniform cooldown regardless of whether email exists (prevents enumeration)
    setCooldown(cooldownKey);

    const admin = await Admin.findOne({ email: normalizedEmail, isActive: true });
    if (admin) {
      await AdminOtp.updateMany(
        { admin: admin._id, purpose: 'PASSWORD_RESET', used: false },
        { $set: { used: true } }
      );

      const otp = generateNumericOtp();
      const salt = crypto.randomBytes(16).toString('hex');
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
      const resendAvailableAt = new Date(Date.now() + RESEND_COOLDOWN_MS);
      const cleanupAt = new Date(Date.now() + OTP_EXPIRY_MS + OTP_CLEANUP_BUFFER_MS);

      const record = await AdminOtp.create({
        admin: admin._id,
        purpose: 'PASSWORD_RESET',
        targetEmail: admin.email,
        otpHash: hashOtp(otp, salt),
        otpSalt: salt,
        maxAttempts: MAX_OTP_ATTEMPTS,
        expiresAt,
        resendAvailableAt,
        cleanupAt
      });
      createdOtpId = record._id;

      await emailService.sendOtpEmail({
        toEmail: admin.email,
        adminName: admin.name,
        otp,
        purpose: 'PASSWORD_RESET',
        expiryMinutes: 5
      });
    }

    return res.json({
      success: true,
      message: 'If an active admin account matches that email, a 6-digit OTP has been sent.',
      expiresInSeconds: 300,
      resendCooldownSeconds: 60
    });
  } catch (error) {
    if (createdOtpId) {
      await AdminOtp.deleteOne({ _id: createdOtpId }).catch(() => {});
    }
    console.error('[Forgot Password Request OTP Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to send password recovery email right now. Please try again shortly.'
    });
  }
};

// @desc Step 2 (Public): Verify Forgot Password OTP and issue single-use verification token
exports.verifyForgotPasswordOtp = async (req, res) => {
  try {
    const { email, otp } = req.body || {};
    const normalizedEmail = String(email || '').toLowerCase().trim();
    const normalizedOtp = String(otp || '').trim();

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Valid email address is required.' });
    }

    if (!/^\d{6}$/.test(normalizedOtp)) {
      return res.status(400).json({ success: false, message: 'Please enter the 6-digit OTP.' });
    }

    const admin = await Admin.findOne({ email: normalizedEmail, isActive: true }).select('_id email');
    if (!admin) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP code.' });
    }

    const record = await AdminOtp.findOne({
      admin: admin._id,
      purpose: 'PASSWORD_RESET',
      targetEmail: admin.email,
      used: false
    }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP code.' });
    }

    if (Date.now() > record.expiresAt.getTime()) {
      record.used = true;
      await record.save();
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new code.'
      });
    }

    if (record.attempts >= record.maxAttempts) {
      record.used = true;
      await record.save();
      return res.status(429).json({
        success: false,
        message: 'Maximum OTP attempts reached. Please request a new OTP.'
      });
    }

    const isMatch = verifyOtpHash(normalizedOtp, record.otpSalt, record.otpHash);
    if (!isMatch) {
      record.attempts += 1;
      if (record.attempts >= record.maxAttempts) {
        record.used = true;
      }
      await record.save();
      const remaining = Math.max(0, record.maxAttempts - record.attempts);
      return res.status(400).json({
        success: false,
        message:
          remaining > 0
            ? `Invalid OTP code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
            : 'Maximum OTP attempts reached. Please request a new OTP.'
      });
    }

    // Burn the OTP immediately and mint a short-lived single-use verificationToken
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    record.used = true;
    record.verifiedAt = new Date();
    record.resetTokenHash = hashVerificationToken(verificationToken);
    record.resetTokenExpiresAt = resetTokenExpiresAt;
    record.resetTokenUsed = false;
    record.cleanupAt = new Date(resetTokenExpiresAt.getTime() + 10 * 60 * 1000);
    await record.save();

    return res.json({
      success: true,
      message: 'OTP verified successfully. Please set your new password.',
      verificationToken
    });
  } catch (error) {
    console.error('[Forgot Password Verify OTP Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to verify OTP code.' });
  }
};

// @desc Step 3 (Public): Reset Admin Password using verified single-use verificationToken
exports.resetForgotPassword = async (req, res) => {
  try {
    const { email, verificationToken, newPassword, confirmPassword } = req.body || {};
    const normalizedEmail = String(email || '').toLowerCase().trim();
    const rawToken = String(verificationToken || '').trim();

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Valid email address is required.' });
    }

    if (!rawToken) {
      return res.status(400).json({
        success: false,
        message: 'OTP verification is required before resetting password.'
      });
    }

    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters.'
      });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match.'
      });
    }

    const admin = await Admin.findOne({ email: normalizedEmail, isActive: true }).select('+password');
    if (!admin) {
      return res.status(400).json({
        success: false,
        message: 'Verification session is invalid or expired.'
      });
    }

    const tokenHash = hashVerificationToken(rawToken);
    const otpRecord = await AdminOtp.findOneAndUpdate(
      {
        admin: admin._id,
        purpose: 'PASSWORD_RESET',
        targetEmail: admin.email,
        used: true,
        resetTokenUsed: false,
        resetTokenHash: tokenHash,
        resetTokenExpiresAt: { $gt: new Date() }
      },
      {
        $set: { resetTokenUsed: true }
      },
      { new: true }
    );

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Verification session is invalid or expired. Please request a new OTP.'
      });
    }

    // Update password using Mongoose save() so pre('save') hashes with bcrypt
    admin.password = newPassword;
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();

    // Invalidate any lingering PASSWORD_RESET OTPs
    await AdminOtp.updateMany(
      { admin: admin._id, purpose: 'PASSWORD_RESET', used: false },
      { $set: { used: true, resetTokenUsed: true } }
    );

    return res.json({
      success: true,
      message: 'Password reset successfully. Please sign in with your new password.'
    });
  } catch (error) {
    console.error('[Forgot Password Reset Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Could not reset password.' });
  }
};

// Strictly for isolated automated tests to clear in-memory cooldown cache between test assertions
exports.__clearCooldownForTest = () => {
  uniformCooldownMap.clear();
};
