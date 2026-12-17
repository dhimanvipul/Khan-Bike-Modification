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

if ((!cloudName || !apiKey || !apiSecret) && process.env.CLOUDINARY_URL) {
  const rawUrl = cleanEnvValue(process.env.CLOUDINARY_URL);
  const match = rawUrl.match(/^cloudinary:\/\/([^:]+):([^@]+)@([^/?#]+)$/i);
  if (match) {
    apiKey = apiKey || decodeURIComponent(match[1]);
    apiSecret = apiSecret || decodeURIComponent(match[2]);
    cloudName = cloudName || decodeURIComponent(match[3]);
  }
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

const uploadBufferToCloudinary = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'kbm_bikes',
        resource_type: 'image',
        quality: 'auto:good',
        fetch_format: 'auto'
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result || !result.secure_url) {
          return reject(new Error('Cloudinary did not return a valid secure image URL.'));
        }
        return resolve(result);
      }
    );
    stream.end(buffer);
  });
};

const persistUploadedImage = async (file, options = {}) => {
  if (!file) {
    const err = new Error('Please provide an image file');
    err.status = 400;
    throw err;
  }

  if (isConfigured) {
    const result = file.buffer
      ? await uploadBufferToCloudinary(file.buffer, options)
      : await cloudinary.uploader.upload(file.path, {
          folder: options.folder || 'kbm_bikes',
          resource_type: 'image',
          quality: 'auto:good',
          fetch_format: 'auto'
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
  persistUploadedImage
};
