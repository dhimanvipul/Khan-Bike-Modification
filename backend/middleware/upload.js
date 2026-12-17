const multer = require('multer');
const path = require('path');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/x-png',
  'image/webp'
]);

const ALLOWED_EXT_RE = /\.(jpe?g|png|webp)$/i;

const fileFilter = (req, file, cb) => {
  const mime = String(file.mimetype || '').toLowerCase();
  const extOk = ALLOWED_EXT_RE.test(path.extname(file.originalname || ''));

  if (ALLOWED_MIME_TYPES.has(mime)) {
    return cb(null, true);
  }

  // Some mobile browsers omit MIME type or send application/octet-stream for gallery photos
  if ((!mime || mime === 'application/octet-stream') && extOk) {
    return cb(null, true);
  }

  return cb(new Error('Invalid file type. Only JPG, JPEG, PNG, and WebP images are allowed.'), false);
};

// Use in-memory buffering so Vercel serverless functions never depend on local disk writes
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter
});

const formatMulterError = (err) => {
  if (!err) return 'Invalid image upload request';
  if (err.code === 'LIMIT_FILE_SIZE') {
    return 'Image file is too large (max 10MB). Please choose a smaller photo.';
  }
  return err.message || 'Image upload validation failed';
};

upload.handleSingle = (fieldName = 'image') => (req, res, next) => {
  upload.single(fieldName)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: formatMulterError(err) });
    }
    return next();
  });
};

upload.handleArray = (fieldName = 'images', maxCount = 6) => (req, res, next) => {
  upload.array(fieldName, maxCount)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: formatMulterError(err) });
    }
    return next();
  });
};

module.exports = upload;
