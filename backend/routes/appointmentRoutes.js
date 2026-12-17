const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const SiteContent = require('../models/SiteContent');
const { protectAdmin } = require('../middleware/auth');
const { submissionLimiter } = require('../middleware/rateLimiter');

const DEFAULT_SLOTS = [
  '10:00 AM - 11:30 AM',
  '11:30 AM - 01:00 PM',
  '02:00 PM - 03:30 PM',
  '03:30 PM - 05:00 PM',
  '05:00 PM - 06:30 PM',
  '06:30 PM - 08:00 PM'
];

const generateBookingRef = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(100 + Math.random() * 900);
  return `KBM-APT-${timestamp}-${random}`;
};

// @route   GET /api/appointments/available-slots
// @desc    Get real-time slot availability for a given date
router.get('/available-slots', async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ success: false, message: 'Date parameter (YYYY-MM-DD) is required' });
    }

    const settings = await SiteContent.findOne({ key: 'main_settings' });
    const configuredSlots = settings && settings.appointmentSlots && settings.appointmentSlots.length > 0
      ? settings.appointmentSlots.filter(s => s.isActive).map(s => s.slot)
      : DEFAULT_SLOTS;

    // Check if the date is marked as a holiday
    if (settings && settings.holidays && settings.holidays.includes(date)) {
      return res.json({
        success: true,
        date,
        isHoliday: true,
        message: 'The workshop is closed on this date',
        slots: []
      });
    }

    // Query active bookings for the specified date
    const activeBookings = await Appointment.find({
      appointmentDate: date,
      status: { $in: ['requested', 'approved', 'rescheduled'] }
    });

    // Map slot counts
    const slotCounts = {};
    activeBookings.forEach(booking => {
      slotCounts[booking.timeSlot] = (slotCounts[booking.timeSlot] || 0) + 1;
    });

    const maxPerSlot = 2; // Maximum concurrent bike bay capacity
    const slotsStatus = configuredSlots.map(slot => {
      const bookedCount = slotCounts[slot] || 0;
      const isAvailable = bookedCount < maxPerSlot;
      return {
        slot,
        bookedCount,
        capacity: maxPerSlot,
        isAvailable
      };
    });

    res.json({
      success: true,
      date,
      isHoliday: false,
      slots: slotsStatus
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/appointments
// @desc    Customer book modification appointment
router.post('/', submissionLimiter, async (req, res) => {
  try {
    const {
      customer,
      bikeDetails,
      serviceId,
      appointmentDate,
      timeSlot,
      additionalRequirements,
      referenceImage
    } = req.body;

    if (!customer || !customer.name || !customer.mobile) {
      return res.status(400).json({ success: false, message: 'Customer name and mobile number are required' });
    }

    if (!bikeDetails || !bikeDetails.brand || !bikeDetails.model) {
      return res.status(400).json({ success: false, message: 'Motorcycle brand and model are required' });
    }

    if (!serviceId || !appointmentDate || !timeSlot) {
      return res.status(400).json({ success: false, message: 'Service, date, and time slot are required' });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(400).json({ success: false, message: 'Selected service was not found' });
    }

    // Double-booking check: prevent exceeding slot capacity
    const existingCount = await Appointment.countDocuments({
      appointmentDate,
      timeSlot,
      status: { $in: ['requested', 'approved', 'rescheduled'] }
    });

    if (existingCount >= 2) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is fully booked for the selected date. Please choose another slot.'
      });
    }

    const bookingReference = generateBookingRef();

    const appointment = await Appointment.create({
      bookingReference,
      customer: {
        name: customer.name.trim(),
        mobile: customer.mobile.trim(),
        email: customer.email ? customer.email.trim() : ''
      },
      bikeDetails: {
        brand: bikeDetails.brand.trim(),
        model: bikeDetails.model.trim(),
        regNumber: bikeDetails.regNumber ? bikeDetails.regNumber.trim() : ''
      },
      service: service._id,
      serviceName: service.name,
      appointmentDate,
      timeSlot,
      additionalRequirements: additionalRequirements || '',
      referenceImage: referenceImage || '',
      status: 'requested'
    });

    res.status(201).json({
      success: true,
      message: 'Appointment requested successfully',
      bookingReference: appointment.bookingReference,
      appointment
    });
  } catch (error) {
    console.error('[Appointment Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/appointments/lookup/:bookingReference
// @desc    Public lookup for appointment booking status
router.get('/lookup/:bookingReference', async (req, res) => {
  try {
    const appointment = await Appointment.findOne({ bookingReference: req.params.bookingReference })
      .populate('service', 'name price estimatedDuration image');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    res.json({ success: true, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/appointments/admin/all
// @desc    Admin view all appointments with filters
router.get('/admin/all', protectAdmin, async (req, res) => {
  try {
    const { status, date, search, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status && status !== 'all') query.status = status;
    if (date) query.appointmentDate = date;

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { bookingReference: searchRegex },
        { 'customer.name': searchRegex },
        { 'customer.mobile': searchRegex },
        { 'bikeDetails.model': searchRegex }
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('service', 'name price estimatedDuration')
      .sort({ appointmentDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      count: appointments.length,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
      currentPage: pageNum,
      appointments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/appointments/:id/status
// @desc    Update appointment status (Admin)
router.put('/:id/status', protectAdmin, async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (status) appointment.status = status;
    if (adminNotes !== undefined) appointment.adminNotes = adminNotes;

    await appointment.save();
    res.json({ success: true, message: 'Appointment updated successfully', appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/appointments/:id/reschedule
// @desc    Reschedule appointment (Admin)
router.put('/:id/reschedule', protectAdmin, async (req, res) => {
  try {
    const { newDate, newSlot, reason } = req.body;

    if (!newDate || !newSlot) {
      return res.status(400).json({ success: false, message: 'New date and slot are required' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Check collision on new date & slot
    const existing = await Appointment.countDocuments({
      _id: { $ne: appointment._id },
      appointmentDate: newDate,
      timeSlot: newSlot,
      status: { $in: ['requested', 'approved', 'rescheduled'] }
    });

    if (existing >= 2) {
      return res.status(400).json({
        success: false,
        message: 'The new slot is already at full capacity on that date.'
      });
    }

    appointment.rescheduleHistory.push({
      originalDate: appointment.appointmentDate,
      originalSlot: appointment.timeSlot,
      newDate,
      newSlot,
      notes: reason || 'Rescheduled by workshop admin'
    });

    appointment.appointmentDate = newDate;
    appointment.timeSlot = newSlot;
    appointment.status = 'rescheduled';
    if (reason) appointment.adminNotes = reason;

    await appointment.save();
    res.json({ success: true, message: 'Appointment rescheduled successfully', appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
