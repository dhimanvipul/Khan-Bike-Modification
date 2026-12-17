const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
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
    specifications: [
      {
        key: { type: String, trim: true },
        value: { type: String, trim: true }
      }
    ],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required']
    },
    categoryName: {
      type: String,
      trim: true
    },
    images: {
      type: [String],
      validate: [val => val.length > 0, 'At least one product image is required']
    },
    // Motorcycle Compatibility
    compatibleBrands: {
      type: [String],
      default: ['Universal']
    },
    compatibleModels: {
      type: [String],
      default: ['All Models']
    },
    bikeCategory: {
      type: String,
      enum: ['Bullet', 'Splendor', 'HF Deluxe', 'CD Deluxe', 'Platina', 'Pulsar', 'Additional Accessories'],
      default: 'Bullet'
    },
    // CRITICAL TWO-PRICE SYSTEM & REFERENCE DISCOUNT (Admin sets independently; NOT EMI)
    withoutFittingPrice: {
      type: Number,
      required: [true, 'Without Fitting price is required'],
      min: [0, 'Price must be non-negative'],
      default: 0
    },
    compareAtPrice: {
      type: Number,
      default: null,
      min: [0, 'Compare at price must be non-negative']
    },
    withFittingPrice: {
      type: Number,
      default: null,
      min: [0, 'Price must be non-negative']
    },
    deliveryCharges: {
      type: Number,
      default: 0,
      min: [0, 'Delivery charges must be non-negative']
    },
    priceUnconfigured: {
      type: Boolean,
      default: false
    },
    is304Steel: {
      type: Boolean,
      default: false
    },
    hasRustingGuarantee: {
      type: Boolean,
      default: false
    },
    fittingAvailable: {
      type: Boolean,
      default: true
    },
    fittingNotes: {
      type: String,
      default: 'Fitted at Khan Bike Modification workshop by expert technicians.'
    },
    stock: {
      type: Number,
      required: [true, 'Stock count is required'],
      min: [0, 'Stock cannot be negative'],
      default: 10
    },
    lowStockThreshold: {
      type: Number,
      default: 3
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isActive: {
      type: Boolean,
      default: true
    },
    totalSold: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true,
    collection: 'kbm_products'
  }
);

// Indexes for fast searching and filtering
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ compatibleBrands: 1 });
productSchema.index({ withoutFittingPrice: 1 });

module.exports = mongoose.model('Product', productSchema, 'kbm_products');
