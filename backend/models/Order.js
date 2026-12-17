const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  slug: {
    type: String
  },
  image: {
    type: String
  },
  // CRITICAL TWO-PRICE SYSTEM: store snapshot of selected option and price
  selectedOption: {
    type: String,
    enum: ['without_fitting', 'with_fitting'],
    required: true
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitDeliveryCharge: {
    type: Number,
    default: 0,
    min: 0
  },
  deliveryTotal: {
    type: Number,
    default: 0,
    min: 0
  },
  lineTotal: {
    type: Number,
    required: true,
    min: 0
  },
  bikeDetails: {
    brand: String,
    model: String
  }
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    customer: {
      name: { type: String, required: true, trim: true },
      mobile: { type: String, required: true, trim: true },
      email: { type: String, trim: true, default: '' }
    },
    fulfilmentType: {
      type: String,
      enum: ['delivery', 'pickup'],
      default: 'pickup'
    },
    shippingAddress: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      pincode: { type: String, default: '' }
    },
    bikeDetails: {
      brand: { type: String, default: '' },
      model: { type: String, default: '' },
      regNumber: { type: String, default: '' }
    },
    orderNotes: {
      type: String,
      default: ''
    },
    items: [orderItemSchema],
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    deliveryCharges: {
      type: Number,
      default: 0,
      min: 0
    },
    discount: {
      type: Number,
      default: 0,
      min: 0
    },
    finalTotal: {
      type: Number,
      required: true,
      min: 0
    },
    idempotencyKey: {
      type: String,
      trim: true,
      index: true,
      sparse: true
    },
    orderStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'ready_for_pickup', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
      index: true
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'rejected', 'failed', 'refunded'],
      default: 'pending',
      index: true
    },
    paymentMethod: {
      type: String,
      enum: ['whatsapp_upi', 'online', 'cod', 'pay_at_shop'],
      default: 'whatsapp_upi'
    },
    paymentDetails: {
      razorpayOrderId: String,
      razorpayPaymentId: String,
      razorpaySignature: String,
      upiTransactionRef: String,
      screenshotUrl: String,
      verificationNote: String,
      verifiedBy: String,
      rejectedAt: Date,
      paidAt: Date
    },
    trackingDetails: {
      carrier: String,
      trackingNumber: String,
      notes: String
    },
    cancellationReason: {
      type: String
    }
  },
  {
    timestamps: true,
    collection: 'kbm_orders'
  }
);

module.exports = mongoose.model('Order', orderSchema, 'kbm_orders');
