const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    customer: {
      name: { type: String, required: [true, 'Customer name is required'], trim: true },
      mobile: { type: String, required: [true, 'Mobile number is required'], trim: true },
      email: { type: String, trim: true, default: '' }
    },
    bikeDetails: {
      brand: { type: String, required: [true, 'Bike brand is required'], trim: true },
      model: { type: String, required: [true, 'Bike model is required'], trim: true },
      regNumber: { type: String, trim: true, default: '' }
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service is required']
    },
    serviceName: {
      type: String,
      required: true
    },
    appointmentDate: {
      type: String, // Stored as YYYY-MM-DD for straightforward comparison and slot collision
      required: [true, 'Appointment date is required']
    },
    timeSlot: {
      type: String, // e.g., '10:00 AM - 11:30 AM'
      required: [true, 'Time slot is required']
    },
    additionalRequirements: {
      type: String,
      default: ''
    },
    referenceImage: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['requested', 'approved', 'rescheduled', 'rejected', 'completed', 'cancelled'],
      default: 'requested',
      index: true
    },
    adminNotes: {
      type: String,
      default: ''
    },
    rescheduleHistory: [
      {
        originalDate: String,
        originalSlot: String,
        newDate: String,
        newSlot: String,
        rescheduledAt: { type: Date, default: Date.now },
        notes: String
      }
    ]
  },
  {
    timestamps: true,
    collection: 'kbm_appointments'
  }
);

// Compound index to help prevent double bookings on same date and slot for active appointments
appointmentSchema.index({ appointmentDate: 1, timeSlot: 1, status: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema, 'kbm_appointments');
