const express = require('express');
const router = express.Router();
const SiteContent = require('../models/SiteContent');
const { protectAdmin } = require('../middleware/auth');

// @route   GET /api/content
// @desc    Get website settings and content for public frontend
router.get('/', async (req, res) => {
  try {
    let content = await SiteContent.findOne({ key: 'main_settings' });
    if (!content) {
      content = await SiteContent.create({ key: 'main_settings' });
    }
    res.json({ success: true, content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/content
// @desc    Update website settings and content (Admin)
router.put('/', protectAdmin, async (req, res) => {
  try {
    const updates = req.body;
    let content = await SiteContent.findOne({ key: 'main_settings' });

    if (!content) {
      content = new SiteContent({ key: 'main_settings', ...updates });
    } else {
      if (updates.brandName) content.brandName = updates.brandName;
      if (updates.tagline) content.tagline = updates.tagline;
      if (updates.logoUrl !== undefined) content.logoUrl = updates.logoUrl;
      if (updates.hero) content.hero = { ...content.hero.toObject(), ...updates.hero };
      if (updates.promotions !== undefined) content.promotions = updates.promotions;
      if (updates.about) content.about = { ...content.about.toObject(), ...updates.about };
      if (updates.gallery !== undefined) content.gallery = updates.gallery;
      if (updates.testimonials !== undefined) content.testimonials = updates.testimonials;
      if (updates.contact) content.contact = { ...content.contact.toObject(), ...updates.contact };
      if (updates.socialLinks) content.socialLinks = { ...content.socialLinks.toObject(), ...updates.socialLinks };
      if (updates.whatsappSettings) {
        content.whatsappSettings = { ...content.whatsappSettings.toObject(), ...updates.whatsappSettings };
        if (updates.whatsappSettings.phoneNumber) {
          content.contact = {
            ...content.contact.toObject(),
            whatsappNumber: updates.whatsappSettings.phoneNumber
          };
        }
      }
      if (updates.upiSettings) {
        content.upiSettings = {
          ...(content.upiSettings ? content.upiSettings.toObject() : {}),
          ...updates.upiSettings
        };
      }
      if (updates.businessHours) content.businessHours = { ...content.businessHours.toObject(), ...updates.businessHours };
      if (updates.appointmentSlots !== undefined) content.appointmentSlots = updates.appointmentSlots;
      if (updates.holidays !== undefined) content.holidays = updates.holidays;
      if (updates.storeSettings) content.storeSettings = { ...content.storeSettings.toObject(), ...updates.storeSettings };
    }

    await content.save();
    res.json({ success: true, message: 'Website content and settings updated successfully', content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
