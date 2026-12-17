const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true
    },
    image: {
      type: String,
      default: ''
    },
    price: {
      type: Number,
      required: [true, 'Starting service price is required'],
      min: 0
    },
    priceNote: {
      type: String,
      default: 'Starting price, final quote depends on bike model & custom work'
    },
    estimatedDuration: {
      type: String,
      default: '1 - 2 Hours'
    },
    applicableBikeModels: {
      type: [String],
      default: ['Universal / All Bikes']
    },
    features: {
      type: [String],
      default: []
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    collection: 'kbm_services'
  }
);

module.exports = mongoose.model('Service', serviceSchema, 'kbm_services');
