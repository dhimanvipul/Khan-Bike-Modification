const mongoose = require('mongoose');

const whatsAppWebhookLogSchema = new mongoose.Schema(
  {
    messageId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    fromNumber: {
      type: String,
      default: '',
      index: true
    },
    eventType: {
      type: String,
      enum: ['message', 'status', 'other'],
      default: 'message'
    },
    messageType: {
      type: String,
      default: 'text'
    },
    messagePreview: {
      type: String,
      default: ''
    },
    matchedTrigger: {
      type: Boolean,
      default: false
    },
    autoReplySent: {
      type: Boolean,
      default: false
    },
    qrImageSent: {
      type: Boolean,
      default: false
    },
    statusDetail: {
      type: String,
      default: 'received'
    },
    metaMessageId: {
      type: String,
      default: ''
    },
    errorMessage: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true,
    collection: 'kbm_whatsapp_webhook_logs'
  }
);

// Automatically expire historical webhook logs after 30 days
whatsAppWebhookLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

module.exports = mongoose.model('WhatsAppWebhookLog', whatsAppWebhookLogSchema, 'kbm_whatsapp_webhook_logs');
