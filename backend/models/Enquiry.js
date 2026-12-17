const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true
    },
    email: {
      type: String,
      trim: true,
      default: ''
    },
    bikeModel: {
      type: String,
      trim: true,
      default: ''
    },
    subject: {
      type: String,
      default: 'General Enquiry'
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['new', 'in_progress', 'resolved'],
      default: 'new',
      index: true
    },
    adminNotes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true,
    collection: 'kbm_enquiries'
  }
);

module.exports = mongoose.model('Enquiry', enquirySchema, 'kbm_enquiries');
