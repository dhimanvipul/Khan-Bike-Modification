const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const PLACEHOLDER_RE = /^(your_|changeme|example|placeholder|none|null|undefined|<)/i;

const cleanEnvValue = (val) => {
  const trimmed = String(val || '').trim().replace(/^["']|["']$/g, '');
  if (!trimmed || PLACEHOLDER_RE.test(trimmed)) return '';
  return trimmed;
};

let cloudName = cleanEnvValue(process.env.CLOUDINARY_CLOUD_NAME);
let apiKey = cleanEnvValue(process.env.CLOUDINARY_API_KEY);
let apiSecret = cleanEnvValue(process.env.CLOUDINARY_API_SECRET);
const uploadPreset = cleanEnvValue(process.env.CLOUDINARY_UPLOAD_PRESET);

if ((!cloudName || !apiKey || !apiSecret) && process.env.CLOUDINARY_URL) {
  const rawUrl = cleanEnvValue(process.env.CLOUDINARY_URL);
  const match = rawUrl.match(/^cloudinary:\/\/([^:]+):([^@]+)@([^/?#]+)$/i);
  if (match) {
    apiKey = apiKey || decodeURIComponent(match[1]);
    apiSecret = apiSecret || decodeURIComponent(match[2]);
    cloudName = cloudName || decodeURIComponent(match[3]);
  }
}

// Guard against accidentally pasting full Cloudinary dashboard/API URLs into CLOUDINARY_CLOUD_NAME
if (cloudName && /[/?:@\s]/.test(cloudName)) {
  console.warn('[Cloudinary] Invalid characters detected in CLOUDINARY_CLOUD_NAME; expected plain cloud name identifier.');
}

const isConfigured = Boolean(cloudName && apiKey && apiSecret);

if (isConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true
  });
  console.log('[Cloudinary] Initialized with cloud credentials');
} else {
  const missing = [];
  if (!cloudName) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!apiKey) missing.push('CLOUDINARY_API_KEY');
  if (!apiSecret) missing.push('CLOUDINARY_API_SECRET');
  console.warn(`[Cloudinary] Missing credentials (${missing.join(', ')}).`);
}

const isServerlessOrProd = () => Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');

const inferSafeExtension = (file = {}) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return ext;
  const mime = String(file.mimetype || '').toLowerCase();
  if (mime.includes('png')) return '.png';
  if (mime.includes('webp')) return '.webp';
  return '.jpg';
};

const inferMimeType = (file = {}) => {
  const ext = inferSafeExtension(file);
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
};

const executeSignedCloudinaryFetch = async (buffer, fileMeta, paramsToSign) => {
  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);
  const mimeType = inferMimeType(fileMeta);
  const ext = inferSafeExtension(fileMeta);
  const safeBase =
    path
      .basename(fileMeta.originalname || 'kbm-image', path.extname(fileMeta.originalname || ''))
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40) || 'kbm-image';
  const filename = `${safeBase}${ext}`;

  const formData = new FormData();
  formData.append('file', new Blob([buffer], { type: mimeType }), filename);
  formData.append('api_key', apiKey);

  for (const [k, v] of Object.entries(paramsToSign)) {
    if (v !== undefined && v !== null && v !== '') {
      formData.append(k, String(v));
    }
  }
  formData.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
    signal: AbortSignal.timeout(45000)
  });

  const rawText = await response.text();
  let data = {};
  try {
    data = JSON.parse(rawText || '{}');
  } catch {
    data = {};
  }

  return { response, data, rawText };
};

/**
 * Uploads an image Buffer to Cloudinary using direct signed multipart POST (no chunked stream quirks
 * and no upload-time transformation params that Strict Transformations / presets reject with 403).
 */
const uploadBufferToCloudinary = async (buffer, options = {}, fileMeta = {}) => {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    throw new Error('Invalid image buffer for upload.');
  }

  if (/[^\w-]/.test(cloudName)) {
    const cfgErr = new Error(
      'Invalid CLOUDINARY_CLOUD_NAME format on server. It should be your short Cloudinary cloud name (letters/numbers/hyphens), not a URL or email.'
    );
    cfgErr.status = 500;
    throw cfgErr;
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = options.folder || 'kbm_bikes';

  // Primary attempt: clean signed upload with folder (and upload_preset only if explicitly configured)
  const primaryParams = {
    timestamp,
    ...(folder ? { folder } : {}),
    ...(uploadPreset ? { upload_preset: uploadPreset } : {})
  };

  let { response, data, rawText } = await executeSignedCloudinaryFetch(buffer, fileMeta, primaryParams);

  // Fallback attempt #1: if folder or upload_preset caused 400/403 restriction, retry minimal signed upload
  if (!response.ok && (response.status === 400 || response.status === 403) && (folder || uploadPreset)) {
    console.warn(`[Cloudinary] Primary upload returned ${response.status}; retrying minimal signed upload without folder/preset.`);
    ({ response, data, rawText } = await executeSignedCloudinaryFetch(buffer, fileMeta, {
      timestamp: Math.floor(Date.now() / 1000)
    }));
  }

  if (response.ok && data.secure_url) {
    return data;
  }

  const cloudErrMsg =
    data?.error?.message ||
    (rawText && !rawText.trim().startsWith('<') ? rawText.slice(0, 220) : '') ||
    `Cloudinary upload rejected with HTTP ${response.status}`;

  console.error(`[Cloudinary Upload Failure] status=${response.status} message=${cloudErrMsg}`);

  const err = new Error(
    response.status === 403
      ? `Cloud storage rejected the upload (403: ${cloudErrMsg}). Please check Cloudinary API permissions/credentials in Vercel settings.`
      : `Cloud image upload failed (${response.status}): ${cloudErrMsg}`
  );
  err.status = response.status === 401 || response.status === 403 ? 502 : response.status || 500;
  err.cloudinaryStatus = response.status;
  throw err;
};

const verifyCloudinaryConnection = async () => {
  if (!isConfigured) {
    return { ok: false, reason: 'Missing Cloudinary environment variables.' };
  }
  try {
    await cloudinary.api.ping();
    return { ok: true };
  } catch (err) {
    const code = err?.error?.http_code || err?.http_code || 500;
    const msg = err?.error?.message || err?.message || `Cloudinary ping failed (${code})`;
    return { ok: false, status: code, reason: msg };
  }
};

const persistUploadedImage = async (file, options = {}) => {
  if (!file) {
    const err = new Error('Please provide an image file');
    err.status = 400;
    throw err;
  }

  if (isConfigured) {
    const buf =
      file.buffer ||
      (file.path && fs.existsSync(file.path) ? fs.readFileSync(file.path) : null);

    const result = await uploadBufferToCloudinary(buf, options, {
      originalname: file.originalname,
      mimetype: file.mimetype
    });

    if (file.path && fs.existsSync(file.path)) {
      try { fs.unlinkSync(file.path); } catch (_) {}
    }

    return {
      url: result.secure_url,
      public_id: result.public_id,
      storage: 'cloudinary'
    };
  }

  // Never fake permanent uploads via ephemeral /uploads/... on Vercel serverless or production
  if (isServerlessOrProd()) {
    const err = new Error(
      'Persistent cloud image storage (Cloudinary) is not configured on the server. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Vercel Environment Variables.'
    );
    err.status = 503;
    err.code = 'CLOUDINARY_NOT_CONFIGURED';
    throw err;
  }

  // Local non-serverless development fallback only
  const localUploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(localUploadsDir)) {
    fs.mkdirSync(localUploadsDir, { recursive: true });
  }
  const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  const ext = inferSafeExtension(file);
  const filename = `kbm-${uniqueSuffix}${ext}`;
  const destPath = path.join(localUploadsDir, filename);

  if (file.buffer) {
    fs.writeFileSync(destPath, file.buffer);
  } else if (file.path && fs.existsSync(file.path)) {
    fs.renameSync(file.path, destPath);
  }

  return {
    url: `/uploads/${filename}`,
    public_id: '',
    storage: 'local',
    filename
  };
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured: () => isConfigured,
  uploadBufferToCloudinary,
  verifyCloudinaryConnection,
  persistUploadedImage
};
