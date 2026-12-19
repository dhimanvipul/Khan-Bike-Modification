const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protectAdmin } = require('../middleware/auth');
const { isCloudinaryConfigured, verifyCloudinaryConnection, persistUploadedImage } = require('../config/cloudinary');

// @route   GET /api/upload/status
// @desc    Verify upload storage status for Admin diagnostics (non-secret)
router.get('/status', protectAdmin, async (req, res) => {
  const configured = isCloudinaryConfigured();
  const isProd = Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');
  const ping = req.query.verify === '1' && configured ? await verifyCloudinaryConnection() : null;

  return res.json({
    success: true,
    configured,
    storage: configured ? 'cloudinary' : isProd ? 'unconfigured' : 'local',
    ...(ping ? { cloudinaryReachable: ping.ok, ...(ping.reason ? { diagnostic: ping.reason } : {}) } : {}),
    message: configured
      ? ping && !ping.ok
        ? `Cloudinary credentials present but API check failed: ${ping.reason}`
        : 'Persistent Cloudinary image storage is active.'
      : isProd
      ? 'Cloudinary credentials are not configured on the server.'
      : 'Local development disk upload active.'
  });
});

// @route   POST /api/upload
// @desc    Upload single image (Protected Admin Route)
router.post('/', protectAdmin, upload.handleSingle('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please provide an image file' });
    }

    const uploaded = await persistUploadedImage(req.file, { folder: 'kbm_bikes' });
    return res.json({
      success: true,
      url: uploaded.url,
      public_id: uploaded.public_id,
      storage: uploaded.storage,
      ...(uploaded.filename ? { filename: uploaded.filename } : {})
    });
  } catch (error) {
    console.error('[Upload Error]:', error.message || error);
    return res.status(error.status || 500).json({
      success: false,
      code: error.code,
      message: error.message || 'Image upload failed'
    });
  }
});

// @route   POST /api/upload/multiple
// @desc    Upload multiple images (Protected Admin Route)
router.post('/multiple', protectAdmin, upload.handleArray('images', 6), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide image files' });
    }

    const uploadedUrls = [];
    let storageType = isCloudinaryConfigured() ? 'cloudinary' : 'local';

    for (const file of req.files) {
      const uploaded = await persistUploadedImage(file, { folder: 'kbm_bikes' });
      uploadedUrls.push(uploaded.url);
      storageType = uploaded.storage;
    }

    return res.json({
      success: true,
      urls: uploadedUrls,
      storage: storageType
    });
  } catch (error) {
    console.error('[Multiple Upload Error]:', error.message || error);
    return res.status(error.status || 500).json({
      success: false,
      code: error.code,
      message: error.message || 'Multiple image upload failed'
    });
  }
});

module.exports = router;
