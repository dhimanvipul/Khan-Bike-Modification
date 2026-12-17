const crypto = require('crypto');

const getCloudConfig = () => {
  const apiVersion = (process.env.WHATSAPP_GRAPH_API_VERSION || 'v21.0').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const businessAccountId = (process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '').trim();
  const accessToken = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const webhookVerifyToken = (process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || '').trim();
  const appSecret = (process.env.WHATSAPP_APP_SECRET || '').trim();
  const publicBackendUrl = (process.env.PUBLIC_BACKEND_URL || '').trim().replace(/\/+$/, '');

  return {
    apiVersion,
    phoneNumberId,
    businessAccountId,
    accessToken,
    webhookVerifyToken,
    appSecret,
    publicBackendUrl,
    isConfigured: Boolean(phoneNumberId && accessToken && webhookVerifyToken)
  };
};

const maskId = (val) => {
  const str = String(val || '').trim();
  if (!str) return '';
  if (str.length <= 4) return '••••';
  return `${'•'.repeat(Math.min(8, str.length - 4))}${str.slice(-4)}`;
};

/**
 * Verify optional Meta X-Hub-Signature-256 HMAC SHA-256 header when WHATSAPP_APP_SECRET is set.
 */
const verifyMetaSignature = (rawBody, signatureHeader) => {
  const { appSecret } = getCloudConfig();
  if (!appSecret) return true; // Signature check skipped if App Secret not configured
  if (!signatureHeader || !rawBody) return false;

  const expected =
    'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');

  const sigBuf = Buffer.from(String(signatureHeader), 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
};

/**
 * Resolve stored QR image URL to an absolute HTTPS URL acceptable to Meta Cloud API.
 */
const resolvePublicQrUrl = (qrImageUrl, req = null) => {
  const raw = String(qrImageUrl || '').trim();
  if (!raw) return '';
  if (/^https:\/\//i.test(raw)) return raw;
  if (/^http:\/\//i.test(raw)) return raw;

  const { publicBackendUrl } = getCloudConfig();
  if (publicBackendUrl) {
    return `${publicBackendUrl}${raw.startsWith('/') ? raw : `/${raw}`}`;
  }
  if (req) {
    const proto = req.headers['x-forwarded-proto'] || req.protocol;
    const host = req.get('host');
    if (host) {
      return `${proto}://${host}${raw.startsWith('/') ? raw : `/${raw}`}`;
    }
  }
  return raw;
};

const graphFetch = async (url, options = {}) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const metaErr =
        data?.error?.error_user_msg ||
        data?.error?.message ||
        `Meta Graph API returned status ${response.status}`;
      const err = new Error(metaErr);
      err.status = response.status;
      err.metaError = data?.error || data;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
};

const sendTextMessage = async ({ to, body }) => {
  const { apiVersion, phoneNumberId, accessToken } = getCloudConfig();
  if (!phoneNumberId || !accessToken) {
    throw new Error('WhatsApp Cloud API credentials (WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_ACCESS_TOKEN) are missing.');
  }

  return graphFetch(`https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: String(to).replace(/[^0-9]/g, ''),
      type: 'text',
      text: {
        preview_url: false,
        body: String(body || '')
      }
    })
  });
};

const sendImageMessage = async ({ to, imageUrl, caption = '' }) => {
  const { apiVersion, phoneNumberId, accessToken } = getCloudConfig();
  if (!phoneNumberId || !accessToken) {
    throw new Error('WhatsApp Cloud API credentials (WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_ACCESS_TOKEN) are missing.');
  }

  const imagePayload = { link: imageUrl };
  if (caption) {
    imagePayload.caption = caption.slice(0, 1024);
  }

  return graphFetch(`https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: String(to).replace(/[^0-9]/g, ''),
      type: 'image',
      image: imagePayload
    })
  });
};

/**
 * Send permanent UPI QR image + customized reply text safely via Meta Cloud API.
 */
const sendQrPaymentReply = async ({ to, qrImageUrl, replyMessage, req = null }) => {
  const resolvedUrl = resolvePublicQrUrl(qrImageUrl, req);
  if (!resolvedUrl || !/^https?:\/\//i.test(resolvedUrl)) {
    throw new Error('Permanent UPI QR URL must be an accessible public HTTPS URL for Meta WhatsApp Cloud API.');
  }

  const cleanMessage = String(replyMessage || '').trim();

  // Meta image caption limit is 1024 characters
  if (cleanMessage.length <= 1024) {
    const imgRes = await sendImageMessage({
      to,
      imageUrl: resolvedUrl,
      caption: cleanMessage
    });
    return {
      metaMessageId: imgRes?.messages?.[0]?.id || '',
      mode: 'image_with_caption'
    };
  }

  // Fallback for very long custom messages: send text first, then permanent QR image
  await sendTextMessage({ to, body: cleanMessage });
  const imgRes = await sendImageMessage({
    to,
    imageUrl: resolvedUrl,
    caption: 'KBM Official UPI Payment QR Code'
  });
  return {
    metaMessageId: imgRes?.messages?.[0]?.id || '',
    mode: 'text_plus_image'
  };
};

/**
 * Live check against Meta Graph API using server credentials.
 */
const verifyMetaConnection = async () => {
  const { apiVersion, phoneNumberId, accessToken } = getCloudConfig();
  if (!phoneNumberId || !accessToken) {
    return {
      connected: false,
      error: 'WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN are not configured in backend .env'
    };
  }

  try {
    const info = await graphFetch(
      `https://graph.facebook.com/${apiVersion}/${phoneNumberId}?fields=id,display_phone_number,verified_name,quality_rating`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );
    return {
      connected: true,
      phoneInfo: {
        id: maskId(info.id),
        displayPhoneNumber: info.display_phone_number || '',
        verifiedName: info.verified_name || '',
        qualityRating: info.quality_rating || ''
      }
    };
  } catch (err) {
    return {
      connected: false,
      error: err.message || 'Unable to verify Meta WhatsApp Cloud API connection'
    };
  }
};

module.exports = {
  getCloudConfig,
  maskId,
  verifyMetaSignature,
  resolvePublicQrUrl,
  sendTextMessage,
  sendImageMessage,
  sendQrPaymentReply,
  verifyMetaConnection
};
