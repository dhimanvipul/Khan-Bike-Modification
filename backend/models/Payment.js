const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true
    },
    orderNumber: {
      type: String,
      required: true
    },
    gatewayName: {
      type: String,
      default: 'Razorpay'
    },
    gatewayOrderId: {
      type: String,
      required: true
    },
    gatewayPaymentId: {
      type: String
    },
    gatewaySignature: {
      type: String
    },
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'INR'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'successful', 'rejected', 'failed', 'refunded'],
      default: 'pending'
    },
    verificationMethod: {
      type: String,
      enum: ['signature', 'webhook', 'manual_cod', 'manual_whatsapp_upi', 'test_sandbox'],
      default: 'signature'
    },
    verificationNote: {
      type: String
    },
    verifiedBy: {
      type: String
    },
    verifiedAt: {
      type: Date
    },
    rawResponse: {
      type: mongoose.Schema.Types.Mixed
    }
  },
  {
    timestamps: true,
    collection: 'kbm_payments'
  }
);

module.exports = mongoose.model('Payment', paymentSchema, 'kbm_payments');
