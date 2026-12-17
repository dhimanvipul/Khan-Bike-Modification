const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protectAdmin } = require('../middleware/auth');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const fs = require('fs');

// @route   POST /api/upload
// @desc    Upload single image (Protected Admin Route)
router.post('/', protectAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please provide an image file' });
    }

    if (isCloudinaryConfigured()) {
      // Upload to Cloudinary
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'kbm_bikes',
        resource_type: 'image'
      });

      // Remove local temp file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      return res.json({
        success: true,
        url: result.secure_url,
        public_id: result.public_id,
        storage: 'cloudinary'
      });
    } else {
      // Local storage fallback (relative path works identically across CRA proxy and production)
      const localUrl = `/uploads/${req.file.filename}`;
      return res.json({
        success: true,
        url: localUrl,
        storage: 'local',
        filename: req.file.filename
      });
    }
  } catch (error) {
    console.error('[Upload Error]:', error);
    // Cleanup local file if error occurred
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({ success: false, message: error.message || 'Image upload failed' });
  }
});

// @route   POST /api/upload/multiple
// @desc    Upload multiple images (Protected Admin Route)
router.post('/multiple', protectAdmin, upload.array('images', 6), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide image files' });
    }

    const uploadedUrls = [];
    const isCloud = isCloudinaryConfigured();
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    for (const file of req.files) {
      if (isCloud) {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'kbm_bikes',
          resource_type: 'image'
        });
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
        uploadedUrls.push(result.secure_url);
      } else {
        uploadedUrls.push(`/uploads/${file.filename}`);
      }
    }

    return res.json({
      success: true,
      urls: uploadedUrls,
      storage: isCloud ? 'cloudinary' : 'local'
    });
  } catch (error) {
    console.error('[Multiple Upload Error]:', error);
    return res.status(500).json({ success: false, message: error.message || 'Multiple image upload failed' });
  }
});

module.exports = router;
