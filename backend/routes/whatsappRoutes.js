const express = require('express');
const fs = require('fs');
const path = require('path');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const WhatsAppAutomation = require('../models/WhatsAppAutomation');
const { DEFAULT_AUTO_REPLY_MESSAGE, DEFAULT_KEYWORDS } = WhatsAppAutomation;
const WhatsAppWebhookLog = require('../models/WhatsAppWebhookLog');
const SiteContent = require('../models/SiteContent');
const upload = require('../middleware/upload');
const { protectAdmin } = require('../middleware/auth');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const {
  getCloudConfig,
  verifyMetaSignature,
  sendQrPaymentReply,
  verifyMetaConnection
} = require('../services/whatsappCloudService');

// Rate limiter for public Meta webhook endpoint to protect against traffic floods
const webhookFloodLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many webhook requests' }
});

const getOrCreateAutomationConfig = async () => {
  let doc = await WhatsAppAutomation.findOne({ key: 'default' });
  if (!doc) {
    doc = await WhatsAppAutomation.create({
      key: 'default',
      enabled: false,
      replyMode: 'payment_keywords',
      keywords: DEFAULT_KEYWORDS,
      autoReplyMessage: DEFAULT_AUTO_REPLY_MESSAGE
    });
  }
  return doc;
};

const normalizePhoneDigits = (raw) => {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
};

const escapeRegex = (str) => String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const matchesPaymentTrigger = (text, keywords = DEFAULT_KEYWORDS) => {
  const clean = String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (!clean) return false;

  const list = Array.isArray(keywords) && keywords.length > 0 ? keywords : DEFAULT_KEYWORDS;
  return list.some((kw) => {
    const normalizedKw = String(kw || '').toLowerCase().trim();
    if (!normalizedKw) return false;
    const regex = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(normalizedKw)}(?:$|[^a-z0-9])`, 'i');
    return regex.test(clean);
  });
};

const extractIncomingMessageText = (msg) => {
  if (!msg) return '';
  if (msg.type === 'text') return msg.text?.body || '';
  if (msg.type === 'button') return msg.button?.text || '';
  if (msg.type === 'interactive') {
    return msg.interactive?.button_reply?.title || msg.interactive?.list_reply?.title || '';
  }
  if (msg.type === 'image') return msg.image?.caption || '';
  return '';
};

const buildStatusResponse = async () => {
  const [automation, siteContent] = await Promise.all([
    getOrCreateAutomationConfig(),
    SiteContent.findOne({ key: 'main_settings' })
  ]);

  const cloudCfg = getCloudConfig();
  const liveConn = cloudCfg.isConfigured ? await verifyMetaConnection() : { connected: false };

  const businessPhoneNumber =
    liveConn.phoneInfo?.displayPhoneNumber ||
    siteContent?.whatsappSettings?.phoneNumber ||
    siteContent?.contact?.whatsappNumber ||
    process.env.WHATSAPP_BUSINESS_PHONE_NUMBER ||
    process.env.WHATSAPP_NUMBER ||
    '';

  return {
    success: true,
    automation: {
      enabled: Boolean(automation.enabled),
      replyMode: automation.replyMode || 'payment_keywords',
      keywords: automation.keywords || DEFAULT_KEYWORDS,
      autoReplyMessage: automation.autoReplyMessage || DEFAULT_AUTO_REPLY_MESSAGE,
      qrImageUrl: automation.qrImageUrl || '',
      totalAutoRepliesSent: automation.totalAutoRepliesSent || 0
    },
    connection: {
      isConfigured: Boolean(cloudCfg.isConfigured),
      connected: Boolean(liveConn.connected),
      connectedNumber: businessPhoneNumber
    }
  };
};

// ============================================================================
// 1. META WHATSAPP CLOUD API WEBHOOK ENDPOINTS (PUBLIC / SIGNATURE-VERIFIED)
// ============================================================================

// @route   GET /api/whatsapp/webhook
// @desc    Meta WhatsApp Cloud API Webhook Verification Challenge
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  const { webhookVerifyToken } = getCloudConfig();
  if (!webhookVerifyToken) {
    console.warn('[WhatsApp Webhook] Verification attempted while WHATSAPP_WEBHOOK_VERIFY_TOKEN is unset.');
    return res.status(403).json({ success: false, message: 'Webhook verify token is not configured on server' });
  }

  if (mode === 'subscribe' && token === webhookVerifyToken && challenge !== undefined) {
    console.log('[WhatsApp Webhook] Meta webhook verified successfully.');
    return res.status(200).send(String(challenge));
  }

  console.warn('[WhatsApp Webhook] Invalid verification token attempt.');
  return res.status(403).json({ success: false, message: 'Webhook verification failed' });
});

// @route   POST /api/whatsapp/webhook
// @desc    Receive incoming WhatsApp messages & delivery status events
router.post('/webhook', webhookFloodLimiter, async (req, res) => {
  try {
    // Optional HMAC SHA-256 verification when WHATSAPP_APP_SECRET is set
    const signatureHeader = req.headers['x-hub-signature-256'];
    if (!verifyMetaSignature(req.rawBody, signatureHeader)) {
      console.warn('[WhatsApp Webhook] Invalid X-Hub-Signature-256 rejected.');
      return res.status(403).json({ success: false, message: 'Invalid webhook signature' });
    }

    const body = req.body;
    if (!body || body.object !== 'whatsapp_business_account' || !Array.isArray(body.entry)) {
      return res.status(400).json({ success: false, message: 'Invalid WhatsApp webhook payload' });
    }

    const [automation, siteContent] = await Promise.all([
      getOrCreateAutomationConfig(),
      SiteContent.findOne({ key: 'main_settings' })
    ]);
    const cloudCfg = getCloudConfig();

    const businessDigits = normalizePhoneDigits(
      siteContent?.whatsappSettings?.phoneNumber ||
        process.env.WHATSAPP_BUSINESS_PHONE_NUMBER ||
        process.env.WHATSAPP_NUMBER ||
        ''
    );

    automation.lastWebhookAt = new Date();
    automation.totalWebhooksReceived = (automation.totalWebhooksReceived || 0) + 1;

    const processingSummary = {
      statusesProcessed: 0,
      messagesProcessed: 0,
      duplicatesSkipped: 0,
      repliesSent: 0
    };

    for (const entry of body.entry) {
      const changes = Array.isArray(entry.changes) ? entry.changes : [];
      for (const change of changes) {
        if (change.field !== 'messages') continue;
        const value = change.value || {};

        // 1) Handle delivery/read status events separately (never trigger QR replies)
        if (Array.isArray(value.statuses) && value.statuses.length > 0) {
          automation.lastStatusAt = new Date();
          for (const st of value.statuses) {
            if (!st || !st.id) continue;
            const statusKey = `status:${st.id}:${st.status || 'unknown'}`;
            try {
              await WhatsAppWebhookLog.create({
                messageId: statusKey,
                fromNumber: st.recipient_id || '',
                eventType: 'status',
                messageType: 'status',
                messagePreview: `Status: ${st.status || 'unknown'}`,
                matchedTrigger: false,
                autoReplySent: false,
                qrImageSent: false,
                statusDetail: st.status || 'status_update',
                metaMessageId: st.id,
                errorMessage: Array.isArray(st.errors) && st.errors[0]
                  ? st.errors[0].title || st.errors[0].message || ''
                  : ''
              });
              processingSummary.statusesProcessed += 1;
            } catch (dupErr) {
              if (dupErr && dupErr.code === 11000) {
                processingSummary.duplicatesSkipped += 1;
              } else {
                console.error('[WhatsApp Webhook Status Log Error]:', dupErr.message);
              }
            }
          }
        }

        // 2) Handle incoming customer messages
        const incomingMessages = Array.isArray(value.messages) ? value.messages : [];
        for (const msg of incomingMessages) {
          if (!msg || !msg.id || !msg.from) continue;

          const msgText = extractIncomingMessageText(msg);
          const fromDigits = normalizePhoneDigits(msg.from);

          // Atomic duplicate-event protection via unique messageId index
          let logDoc;
          try {
            logDoc = await WhatsAppWebhookLog.create({
              messageId: msg.id,
              fromNumber: fromDigits,
              eventType: 'message',
              messageType: msg.type || 'unknown',
              messagePreview: msgText ? msgText.slice(0, 200) : `[${msg.type || 'media'}]`,
              statusDetail: 'received'
            });
          } catch (dupErr) {
            if (dupErr && dupErr.code === 11000) {
              processingSummary.duplicatesSkipped += 1;
              continue;
            }
            throw dupErr;
          }

          processingSummary.messagesProcessed += 1;

          // Ignore accidental echo from our own business number
          if (businessDigits && fromDigits === businessDigits) {
            logDoc.statusDetail = 'ignored_self_echo';
            await logDoc.save();
            continue;
          }

          if (!automation.enabled) {
            logDoc.statusDetail = 'automation_disabled';
            await logDoc.save();
            continue;
          }

          if (!automation.qrImageUrl) {
            logDoc.statusDetail = 'missing_qr_image';
            await logDoc.save();
            continue;
          }

          const shouldReply =
            automation.replyMode === 'all_messages' ||
            matchesPaymentTrigger(msgText, automation.keywords);

          logDoc.matchedTrigger = shouldReply;

          if (!shouldReply) {
            logDoc.statusDetail = 'keyword_not_matched';
            await logDoc.save();
            continue;
          }

          // Per-sender cooldown anti-spam rate limit
          const cooldown = Number(automation.cooldownSeconds ?? 60);
          if (cooldown > 0) {
            const recentAutoReply = await WhatsAppWebhookLog.findOne({
              _id: { $ne: logDoc._id },
              fromNumber: fromDigits,
              autoReplySent: true,
              createdAt: { $gte: new Date(Date.now() - cooldown * 1000) }
            });

            if (recentAutoReply) {
              logDoc.statusDetail = 'sender_rate_limited';
              await logDoc.save();
              continue;
            }
          }

          if (!cloudCfg.phoneNumberId || !cloudCfg.accessToken) {
            logDoc.statusDetail = 'missing_meta_credentials';
            logDoc.errorMessage = 'WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN not configured';
            await logDoc.save();
            continue;
          }

          try {
            const sendResult = await sendQrPaymentReply({
              to: fromDigits,
              qrImageUrl: automation.qrImageUrl,
              replyMessage: automation.autoReplyMessage || DEFAULT_AUTO_REPLY_MESSAGE,
              req
            });

            logDoc.autoReplySent = true;
            logDoc.qrImageSent = true;
            logDoc.statusDetail = 'qr_sent';
            logDoc.metaMessageId = sendResult.metaMessageId || '';
            await logDoc.save();

            automation.lastAutoReplyAt = new Date();
            automation.lastMetaError = '';
            automation.totalAutoRepliesSent = (automation.totalAutoRepliesSent || 0) + 1;
            processingSummary.repliesSent += 1;
          } catch (sendErr) {
            logDoc.autoReplySent = false;
            logDoc.qrImageSent = false;
            logDoc.statusDetail = 'meta_send_failed';
            logDoc.errorMessage = sendErr.message || 'Meta Graph API send failed';
            await logDoc.save();

            automation.lastMetaError = sendErr.message || 'Meta Graph API send failed';
            console.error('[WhatsApp Auto QR Send Error]:', sendErr.message);
          }
        }
      }
    }

    await automation.save();
    return res.status(200).json({ success: true, ...processingSummary });
  } catch (error) {
    console.error('[WhatsApp Webhook Processing Error]:', error);
    // Always respond 200 to Meta for valid JSON webhook payloads unless signature/schema invalid
    return res.status(200).json({ success: false, message: 'Webhook logged with internal error' });
  }
});

// ============================================================================
// 2. PROTECTED ADMIN ROUTES — WHATSAPP AUTOMATION MANAGEMENT
// ============================================================================

// @route   GET /api/whatsapp/automation
// @desc    Get non-secret WhatsApp automation settings, credential status & recent logs
router.get('/automation', protectAdmin, async (req, res) => {
  try {
    const payload = await buildStatusResponse(req);
    return res.json(payload);
  } catch (error) {
    console.error('[WhatsApp Automation Fetch Error]:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/whatsapp/automation
// @desc    Update WhatsApp automation toggles, trigger mode, reply text & business phone number
router.put('/automation', protectAdmin, async (req, res) => {
  try {
    const {
      enabled,
      replyMode,
      keywords,
      autoReplyMessage,
      cooldownSeconds,
      businessPhoneNumber
    } = req.body;

    const automation = await getOrCreateAutomationConfig();

    if (enabled !== undefined) automation.enabled = Boolean(enabled);
    if (['payment_keywords', 'all_messages'].includes(replyMode)) {
      automation.replyMode = replyMode;
    }
    if (Array.isArray(keywords)) {
      const cleanKws = keywords
        .map((k) => String(k || '').trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 30);
      automation.keywords = cleanKws.length > 0 ? cleanKws : DEFAULT_KEYWORDS;
    }
    if (autoReplyMessage !== undefined) {
      const msg = String(autoReplyMessage || '').trim();
      if (!msg) {
        return res.status(400).json({ success: false, message: 'Automatic reply message cannot be empty' });
      }
      automation.autoReplyMessage = msg.slice(0, 2000);
    }
    if (cooldownSeconds !== undefined) {
      const cd = Number(cooldownSeconds);
      automation.cooldownSeconds = Number.isFinite(cd) ? Math.min(86400, Math.max(0, Math.round(cd))) : 60;
    }

    await automation.save();

    // Update public WhatsApp business number cleanly in SiteContent (non-secret)
    if (businessPhoneNumber !== undefined) {
      const cleaned = normalizePhoneDigits(businessPhoneNumber);
      if (cleaned) {
        let content = await SiteContent.findOne({ key: 'main_settings' });
        if (!content) {
          content = new SiteContent({ key: 'main_settings' });
        }
        content.whatsappSettings = {
          ...(content.whatsappSettings ? content.whatsappSettings.toObject() : {}),
          phoneNumber: cleaned
        };
        content.contact = {
          ...(content.contact ? content.contact.toObject() : {}),
          whatsappNumber: cleaned
        };
        await content.save();
      }
    }

    const payload = await buildStatusResponse(req);
    return res.json({ ...payload, message: 'WhatsApp automation settings saved successfully' });
  } catch (error) {
    console.error('[WhatsApp Automation Update Error]:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/whatsapp/automation/qr
// @desc    Upload or replace the permanent UPI QR image (Cloudinary primary, local disk fallback)
router.post('/automation/qr', protectAdmin, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message || 'Invalid QR image upload' });
    }
    return next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select a valid QR image (JPG, PNG, or WebP, max 5MB).' });
    }

    const automation = await getOrCreateAutomationConfig();

    // Remove previous asset safely
    if (automation.qrPublicId && isCloudinaryConfigured()) {
      try {
        await cloudinary.uploader.destroy(automation.qrPublicId);
      } catch (destroyErr) {
        console.warn('[WhatsApp QR Cleanup Warning]:', destroyErr.message);
      }
    } else if (automation.qrImageUrl && automation.qrImageUrl.startsWith('/uploads/')) {
      const oldLocal = path.join(__dirname, '..', automation.qrImageUrl.replace(/^\//, ''));
      if (fs.existsSync(oldLocal)) {
        try { fs.unlinkSync(oldLocal); } catch (_) {}
      }
    }

    if (isCloudinaryConfigured()) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'kbm_qr',
        resource_type: 'image'
      });
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      automation.qrImageUrl = result.secure_url;
      automation.qrPublicId = result.public_id;
      automation.qrStorage = 'cloudinary';
    } else {
      automation.qrImageUrl = `/uploads/${req.file.filename}`;
      automation.qrPublicId = '';
      automation.qrStorage = 'local';
    }

    await automation.save();
    const payload = await buildStatusResponse(req);
    return res.json({
      ...payload,
      message: 'Permanent UPI QR code uploaded successfully!'
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (_) {}
    }
    console.error('[WhatsApp QR Upload Error]:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to upload QR image' });
  }
});

// @route   DELETE /api/whatsapp/automation/qr
// @desc    Remove permanent UPI QR image
router.delete('/automation/qr', protectAdmin, async (req, res) => {
  try {
    const automation = await getOrCreateAutomationConfig();

    if (automation.qrPublicId && isCloudinaryConfigured()) {
      try {
        await cloudinary.uploader.destroy(automation.qrPublicId);
      } catch (destroyErr) {
        console.warn('[WhatsApp QR Destroy Warning]:', destroyErr.message);
      }
    } else if (automation.qrImageUrl && automation.qrImageUrl.startsWith('/uploads/')) {
      const oldLocal = path.join(__dirname, '..', automation.qrImageUrl.replace(/^\//, ''));
      if (fs.existsSync(oldLocal)) {
        try { fs.unlinkSync(oldLocal); } catch (_) {}
      }
    }

    automation.qrImageUrl = '';
    automation.qrPublicId = '';
    automation.qrStorage = 'none';
    await automation.save();

    const payload = await buildStatusResponse(req);
    return res.json({ ...payload, message: 'Permanent UPI QR image removed.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/whatsapp/automation/test
// @desc    Test WhatsApp Automation status and optional test QR delivery (owner-safe messaging)
router.post('/automation/test', protectAdmin, async (req, res) => {
  try {
    const { testPhoneNumber = '', sendSampleMessage = false } = req.body || {};
    const automation = await getOrCreateAutomationConfig();
    const cloudCfg = getCloudConfig();
    const connectionResult = cloudCfg.isConfigured ? await verifyMetaConnection() : { connected: false };

    if (!connectionResult.connected) {
      return res.json({
        success: true,
        connected: false,
        readyForLive: false,
        message: 'WhatsApp automation is not configured yet. Please contact your website developer.'
      });
    }

    if (!automation.qrImageUrl) {
      return res.json({
        success: true,
        connected: true,
        readyForLive: false,
        message: 'Please upload your UPI QR code first before testing.'
      });
    }

    if (sendSampleMessage && testPhoneNumber) {
      const cleanRecipient = normalizePhoneDigits(testPhoneNumber);
      if (cleanRecipient.length < 10) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid 10-digit WhatsApp number.'
        });
      }

      try {
        await sendQrPaymentReply({
          to: cleanRecipient,
          qrImageUrl: automation.qrImageUrl,
          replyMessage: automation.autoReplyMessage || DEFAULT_AUTO_REPLY_MESSAGE,
          req
        });
        return res.json({
          success: true,
          connected: true,
          readyForLive: Boolean(automation.enabled),
          testSent: true,
          message: 'Test QR code and reply message sent successfully!'
        });
      } catch (sendErr) {
        console.error('[WhatsApp Test Send Error]:', sendErr.message);
        return res.status(400).json({
          success: false,
          connected: true,
          readyForLive: false,
          testSent: false,
          message: 'Could not send test message right now. Please verify the number or contact your website developer.'
        });
      }
    }

    const readyForLive = Boolean(automation.enabled && automation.qrImageUrl && connectionResult.connected);
    return res.json({
      success: true,
      connected: true,
      readyForLive,
      message: readyForLive
        ? 'WhatsApp Automation is connected and ready to send your UPI QR code.'
        : 'WhatsApp is connected. Turn ON Automatic QR Reply and save your settings to activate it.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Unable to run automation test right now.' });
  }
});

module.exports = router;
