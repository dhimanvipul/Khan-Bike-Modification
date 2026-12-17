const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry');
const { protectAdmin } = require('../middleware/auth');
const { submissionLimiter } = require('../middleware/rateLimiter');

// @route   POST /api/enquiries
// @desc    Submit customer enquiry / contact message
router.post('/', submissionLimiter, async (req, res) => {
  try {
    const { name, mobile, email, bikeModel, subject, message } = req.body;

    if (!name || !mobile || !message) {
      return res.status(400).json({ success: false, message: 'Name, mobile, and message are required' });
    }

    const enquiry = await Enquiry.create({
      name: name.trim(),
      mobile: mobile.trim(),
      email: email ? email.trim() : '',
      bikeModel: bikeModel ? bikeModel.trim() : '',
      subject: subject ? subject.trim() : 'General Customer Enquiry',
      message: message.trim(),
      status: 'new'
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your enquiry has been received. Our team will contact you shortly.',
      enquiryId: enquiry._id
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/enquiries/admin/all
// @desc    Admin get all enquiries
router.get('/admin/all', protectAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Enquiry.countDocuments(query);
    const enquiries = await Enquiry.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      count: enquiries.length,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
      currentPage: pageNum,
      enquiries
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/enquiries/:id/status
// @desc    Update enquiry status & admin notes
router.put('/:id/status', protectAdmin, async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    if (status) enquiry.status = status;
    if (adminNotes !== undefined) enquiry.adminNotes = adminNotes;

    await enquiry.save();
    res.json({ success: true, message: 'Enquiry updated successfully', enquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/enquiries/:id
// @desc    Delete enquiry (Admin)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    await Enquiry.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Enquiry deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
