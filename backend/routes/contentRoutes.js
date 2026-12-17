const express = require('express');
const router = express.Router();
const SiteContent = require('../models/SiteContent');
const { protectAdmin } = require('../middleware/auth');
const {
  isValidHttpUrl,
  isValidGoogleMapsUrl,
  resolveGoogleMapsEmbedUrl
} = require('../utils/siteLinks');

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
    const updates = req.body || {};

    // Validate Google Maps link when provided (non-empty)
    if (updates.contact && typeof updates.contact.googleMapsUrl === 'string') {
      const trimmedMapUrl = updates.contact.googleMapsUrl.trim();
      if (trimmedMapUrl && !isValidGoogleMapsUrl(trimmedMapUrl)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid Google Maps URL (e.g. https://maps.app.goo.gl/... or https://www.google.com/maps/...).'
        });
      }
      updates.contact.googleMapsUrl = trimmedMapUrl;
    }

    // Validate social media URLs when provided (non-empty)
    if (updates.socialLinks) {
      const urlFields = [
        { key: 'instagram', label: 'Instagram' },
        { key: 'facebook', label: 'Facebook' },
        { key: 'youtube', label: 'YouTube' },
        { key: 'whatsapp', label: 'WhatsApp' }
      ];
      for (const { key, label } of urlFields) {
        if (typeof updates.socialLinks[key] === 'string') {
          const trimmed = updates.socialLinks[key].trim();
          if (trimmed && !isValidHttpUrl(trimmed)) {
            return res.status(400).json({
              success: false,
              message: `Please enter a valid ${label} URL starting with http:// or https://.`
            });
          }
          updates.socialLinks[key] = trimmed;
        }
      }
    }

    let content = await SiteContent.findOne({ key: 'main_settings' });

    if (!content) {
      content = new SiteContent({ key: 'main_settings', ...updates });
      if (updates.contact?.googleMapsUrl) {
        const resolvedEmbed = await resolveGoogleMapsEmbedUrl(
          updates.contact.googleMapsUrl,
          updates.contact.address || ''
        );
        if (resolvedEmbed) {
          content.contact.embedMapUrl = resolvedEmbed;
        }
      }
    } else {
      if (updates.brandName) content.brandName = updates.brandName;
      if (updates.tagline) content.tagline = updates.tagline;
      if (updates.logoUrl !== undefined) content.logoUrl = updates.logoUrl;
      if (updates.hero) content.hero = { ...content.hero.toObject(), ...updates.hero };
      if (updates.promotions !== undefined) content.promotions = updates.promotions;
      if (updates.about) content.about = { ...content.about.toObject(), ...updates.about };
      if (updates.gallery !== undefined) content.gallery = updates.gallery;
      if (updates.testimonials !== undefined) content.testimonials = updates.testimonials;
      if (updates.contact) {
        const existingContact = content.contact ? content.contact.toObject() : {};
        const prevMapUrl = (existingContact.googleMapsUrl || '').trim();
        const prevEmbedUrl = (existingContact.embedMapUrl || '').trim();
        const mergedContact = { ...existingContact, ...updates.contact };

        const nextMapUrl =
          typeof updates.contact.googleMapsUrl === 'string'
            ? updates.contact.googleMapsUrl.trim()
            : prevMapUrl;
        const incomingEmbedUrl =
          typeof updates.contact.embedMapUrl === 'string'
            ? updates.contact.embedMapUrl.trim()
            : prevEmbedUrl;

        // Recompute embedMapUrl automatically when Admin changes googleMapsUrl
        if (nextMapUrl && (nextMapUrl !== prevMapUrl || incomingEmbedUrl === prevEmbedUrl || !incomingEmbedUrl)) {
          const resolvedEmbed = await resolveGoogleMapsEmbedUrl(
            nextMapUrl,
            mergedContact.address || existingContact.address || ''
          );
          if (resolvedEmbed) {
            mergedContact.embedMapUrl = resolvedEmbed;
          }
        }
        content.contact = mergedContact;
      }
      if (updates.socialLinks) {
        const existingSocial = content.socialLinks ? content.socialLinks.toObject() : {};
        content.socialLinks = {
          ...existingSocial,
          ...updates.socialLinks,
          showInstagram:
            updates.socialLinks.showInstagram !== undefined
              ? Boolean(updates.socialLinks.showInstagram)
              : existingSocial.showInstagram !== false,
          showFacebook:
            updates.socialLinks.showFacebook !== undefined
              ? Boolean(updates.socialLinks.showFacebook)
              : existingSocial.showFacebook !== false,
          showYoutube:
            updates.socialLinks.showYoutube !== undefined
              ? Boolean(updates.socialLinks.showYoutube)
              : existingSocial.showYoutube !== false,
          showWhatsApp:
            updates.socialLinks.showWhatsApp !== undefined
              ? Boolean(updates.socialLinks.showWhatsApp)
              : existingSocial.showWhatsApp !== false
        };
      }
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
