const mongoose = require('mongoose');

const adminOtpSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
      index: true
    },
    purpose: {
      type: String,
      enum: ['EMAIL_CHANGE', 'PASSWORD_RESET'],
      required: true,
      index: true
    },
    targetEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    otpHash: {
      type: String,
      required: true
    },
    otpSalt: {
      type: String,
      required: true
    },
    attempts: {
      type: Number,
      default: 0
    },
    maxAttempts: {
      type: Number,
      default: 5
    },
    expiresAt: {
      type: Date,
      required: true
    },
    resendAvailableAt: {
      type: Date,
      required: true
    },
    used: {
      type: Boolean,
      default: false,
      index: true
    },
    verifiedAt: {
      type: Date
    },
    resetTokenHash: {
      type: String,
      default: null
    },
    resetTokenExpiresAt: {
      type: Date,
      default: null
    },
    resetTokenUsed: {
      type: Boolean,
      default: false
    },
    cleanupAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 }
    }
  },
  {
    timestamps: true,
    collection: 'kbm_admin_otps'
  }
);

adminOtpSchema.index({ admin: 1, purpose: 1, used: 1 });

module.exports = mongoose.model('AdminOtp', adminOtpSchema, 'kbm_admin_otps');
