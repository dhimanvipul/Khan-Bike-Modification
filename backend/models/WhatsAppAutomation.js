const mongoose = require('mongoose');

const DEFAULT_AUTO_REPLY_MESSAGE = [
  'Hello! Thank you for contacting KBM.',
  '',
  'Please scan the attached QR code to complete your payment.',
  '',
  'After completing the payment, kindly share your payment screenshot here.',
  '',
  'Our team will verify your payment and update your order status shortly.',
  '',
  'Thank you for shopping with KBM!'
].join('\n');

const DEFAULT_KEYWORDS = ['payment', 'qr', 'pay', 'payment qr', 'upi'];

const whatsAppAutomationSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default'
    },
    enabled: {
      type: Boolean,
      default: false
    },
    replyMode: {
      type: String,
      enum: ['payment_keywords', 'all_messages'],
      default: 'payment_keywords'
    },
    keywords: {
      type: [String],
      default: DEFAULT_KEYWORDS
    },
    autoReplyMessage: {
      type: String,
      default: DEFAULT_AUTO_REPLY_MESSAGE,
      maxlength: [2000, 'Auto reply message cannot exceed 2000 characters']
    },
    qrImageUrl: {
      type: String,
      default: ''
    },
    qrPublicId: {
      type: String,
      default: ''
    },
    qrStorage: {
      type: String,
      enum: ['cloudinary', 'local', 'none'],
      default: 'none'
    },
    cooldownSeconds: {
      type: Number,
      default: 60,
      min: 0,
      max: 86400
    },
    lastWebhookAt: {
      type: Date,
      default: null
    },
    lastAutoReplyAt: {
      type: Date,
      default: null
    },
    lastStatusAt: {
      type: Date,
      default: null
    },
    lastMetaError: {
      type: String,
      default: ''
    },
    totalWebhooksReceived: {
      type: Number,
      default: 0
    },
    totalAutoRepliesSent: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true,
    collection: 'kbm_whatsapp_automation'
  }
);

module.exports = mongoose.model('WhatsAppAutomation', whatsAppAutomationSchema, 'kbm_whatsapp_automation');
module.exports.DEFAULT_AUTO_REPLY_MESSAGE = DEFAULT_AUTO_REPLY_MESSAGE;
module.exports.DEFAULT_KEYWORDS = DEFAULT_KEYWORDS;
