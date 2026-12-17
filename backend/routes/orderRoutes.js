const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Product = require('../models/Product');
const SiteContent = require('../models/SiteContent');
const {
  protectAdmin,
  normalizeMobile,
  generateCustomerToken,
  decodeCustomerTokenFromReq,
  decodeAdminFromReq,
  canCustomerAccessOrder
} = require('../middleware/auth');
const { submissionLimiter } = require('../middleware/rateLimiter');

// Helper to generate unique order number
const generateOrderNumber = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `KBM-${timestamp}-${random}`;
};

const escapeRegex = (str) => String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildMobileSuffixRegex = (tenDigits) => {
  const clean = normalizeMobile(tenDigits);
  if (clean.length < 6) return null;
  return new RegExp(clean.split('').map(escapeRegex).join('[^0-9]*') + '$');
};

// Helper to build/merge customer token after order creation
const buildCheckoutCustomerToken = (req, order) => {
  const existing = decodeCustomerTokenFromReq(req);
  const orderMobile = normalizeMobile(order.customer?.mobile);
  let mergedOrders = [order.orderNumber];
  let scope = 'session_orders';

  if (existing && existing.mobile === orderMobile) {
    mergedOrders = [...(existing.orderNumbers || []), order.orderNumber];
    if (existing.scope === 'verified_phone') {
      scope = 'verified_phone';
    }
  }

  return generateCustomerToken({
    mobile: orderMobile,
    orderNumbers: mergedOrders,
    scope
  });
};

// @route   POST /api/orders
// @desc    Guest checkout - Create order with server-side price validation
router.post('/', submissionLimiter, async (req, res) => {
  try {
    const {
      customer,
      items,
      fulfilmentType = 'pickup',
      shippingAddress,
      bikeDetails,
      orderNotes,
      paymentMethod = 'whatsapp_upi',
      idempotencyKey
    } = req.body;

    // Prevent duplicate order creation on repeated Pay Now clicks
    if (idempotencyKey && typeof idempotencyKey === 'string' && idempotencyKey.trim() !== '') {
      const existingOrder = await Order.findOne({ idempotencyKey: idempotencyKey.trim() });
      if (existingOrder) {
        return res.status(200).json({
          success: true,
          reused: true,
          message: 'Order already initialized',
          orderNumber: existingOrder.orderNumber,
          customerToken: buildCheckoutCustomerToken(req, existingOrder),
          order: existingOrder
        });
      }
    }

    // Validate customer details
    if (!customer || !customer.name || !customer.mobile) {
      return res.status(400).json({ success: false, message: 'Customer name and mobile number are required' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty' });
    }

    if (fulfilmentType === 'delivery') {
      if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.pincode) {
        return res.status(400).json({
          success: false,
          message: 'Complete delivery address (Street, City, Pincode) is required for shipping'
        });
      }
    }

    // Get site settings for delivery charges
    const settings = await SiteContent.findOne({ key: 'main_settings' });
    const storeSettings = settings ? settings.storeSettings : {
      deliveryCharges: 99,
      freeDeliveryThreshold: 1999,
      enableDelivery: true,
      enablePickup: true,
      enableOnlinePayment: true,
      enableCOD: true
    };

    if (fulfilmentType === 'delivery' && !storeSettings.enableDelivery) {
      return res.status(400).json({ success: false, message: 'Delivery is currently unavailable. Please select Shop Pickup.' });
    }

    let calculatedSubtotal = 0;
    let calculatedDeliveryCharges = 0;
    const validatedItems = [];

    // CRITICAL: Server-side validation of products, two-price options, and stock
    for (const item of items) {
      const product = await Product.findById(item.productId || item._id);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product with ID ${item.productId || item._id} was not found`
        });
      }

      if (!product.isActive) {
        return res.status(400).json({
          success: false,
          message: `Product "${product.name}" is currently unavailable`
        });
      }

      const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Available stock: ${product.stock}`
        });
      }

      const selectedOption = item.selectedOption === 'with_fitting' ? 'with_fitting' : 'without_fitting';

      let unitPrice = 0;
      if (selectedOption === 'with_fitting') {
        if (!product.fittingAvailable || !product.withFittingPrice || product.withFittingPrice <= 0) {
          return res.status(400).json({
            success: false,
            message: `Fitting price for "${product.name}" is not yet configured. Please select Without Fitting or contact us on WhatsApp.`
          });
        }
        unitPrice = product.withFittingPrice;
      } else {
        if (product.priceUnconfigured || !product.withoutFittingPrice || product.withoutFittingPrice <= 0) {
          return res.status(400).json({
            success: false,
            message: `Selling price for "${product.name}" has not been configured yet. Please contact us on WhatsApp.`
          });
        }
        unitPrice = product.withoutFittingPrice;
      }

      const lineTotal = unitPrice * quantity;
      calculatedSubtotal += lineTotal;

      // Server-side product-wise delivery calculation (default ₹0 when unconfigured)
      const unitDeliveryCharge = Math.max(0, Number(product.deliveryCharges) || 0);
      const deliveryTotal = fulfilmentType === 'delivery' ? unitDeliveryCharge * quantity : 0;
      calculatedDeliveryCharges += deliveryTotal;

      validatedItems.push({
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images && product.images.length > 0 ? product.images[0] : '',
        selectedOption,
        unitPrice,
        quantity,
        unitDeliveryCharge,
        deliveryTotal,
        lineTotal,
        bikeDetails: {
          brand: item.bikeBrand || (bikeDetails && bikeDetails.brand) || '',
          model: item.bikeModel || (bikeDetails && bikeDetails.model) || ''
        }
      });
    }

    // Total delivery charges strictly equal sum of product-wise delivery charges (₹0 for Workshop Pickup)
    const deliveryCharges = fulfilmentType === 'delivery' ? calculatedDeliveryCharges : 0;

    const discount = 0;
    const finalTotal = calculatedSubtotal + deliveryCharges - discount;
    const orderNumber = generateOrderNumber();
    const validPaymentMethods = ['whatsapp_upi', 'cod', 'pay_at_shop'];
    const normalizedPaymentMethod = validPaymentMethods.includes(paymentMethod) ? paymentMethod : 'whatsapp_upi';

    const orderPayload = {
      orderNumber,
      customer: {
        name: customer.name.trim(),
        mobile: customer.mobile.trim(),
        email: customer.email ? customer.email.trim() : ''
      },
      fulfilmentType,
      shippingAddress: fulfilmentType === 'delivery' ? shippingAddress : {},
      bikeDetails: bikeDetails || {},
      orderNotes: orderNotes || '',
      items: validatedItems,
      subtotal: calculatedSubtotal,
      deliveryCharges,
      discount,
      finalTotal,
      orderStatus: 'pending',
      paymentStatus: 'pending',
      paymentMethod: normalizedPaymentMethod
    };

    if (idempotencyKey && typeof idempotencyKey === 'string' && idempotencyKey.trim() !== '') {
      orderPayload.idempotencyKey = idempotencyKey.trim();
    }

    const order = await Order.create(orderPayload);

    // Record initial pending payment entry for WhatsApp / UPI verification queue
    if (normalizedPaymentMethod === 'whatsapp_upi') {
      await Payment.create({
        order: order._id,
        orderNumber: order.orderNumber,
        gatewayName: 'WhatsApp UPI',
        gatewayOrderId: order.orderNumber,
        amount: order.finalTotal,
        currency: 'INR',
        paymentStatus: 'pending',
        verificationMethod: 'manual_whatsapp_upi'
      });
    }

    // Update stock and totalSold
    for (const item of validatedItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, totalSold: item.quantity }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      orderNumber: order.orderNumber,
      customerToken: buildCheckoutCustomerToken(req, order),
      order
    });
  } catch (error) {
    console.error('[Create Order Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/orders/customer/verify-lookup
// @desc    Verify Order ID + Phone number to unlock customer's orders securely
router.post('/customer/verify-lookup', submissionLimiter, async (req, res) => {
  try {
    const cleanOrderNum = String(req.body.orderNumber || '').trim().toUpperCase();
    const cleanMobile = normalizeMobile(req.body.mobile);

    if (!cleanOrderNum || cleanMobile.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid Order ID and 10-digit mobile number'
      });
    }

    const matchedOrder = await Order.findOne({
      orderNumber: new RegExp(`^${escapeRegex(cleanOrderNum)}$`, 'i')
    });

    if (!matchedOrder || normalizeMobile(matchedOrder.customer?.mobile) !== cleanMobile) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Order ID or mobile number. Please check both details.'
      });
    }

    const mobileRegex = buildMobileSuffixRegex(cleanMobile);
    const candidateOrders = mobileRegex
      ? await Order.find({ 'customer.mobile': mobileRegex }).sort({ createdAt: -1 })
      : [matchedOrder];

    const verifiedOrders = candidateOrders.filter(
      (o) => normalizeMobile(o.customer?.mobile) === cleanMobile
    );

    const customerToken = generateCustomerToken({
      mobile: cleanMobile,
      orderNumbers: verifiedOrders.map((o) => o.orderNumber),
      scope: 'verified_phone'
    });

    res.json({
      success: true,
      message: 'Order verified successfully',
      customerToken,
      order: matchedOrder,
      orders: verifiedOrders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/orders/my-orders
// @desc    Fetch authenticated customer's own orders only
router.get('/my-orders', async (req, res) => {
  try {
    const customerToken = decodeCustomerTokenFromReq(req);
    if (!customerToken) {
      return res.status(401).json({
        success: false,
        requiresVerification: true,
        message: 'Please verify your Order ID and phone number to view your orders'
      });
    }

    let orders = [];
    if (customerToken.scope === 'verified_phone' && customerToken.mobile) {
      const mobileRegex = buildMobileSuffixRegex(customerToken.mobile);
      const candidates = mobileRegex
        ? await Order.find({ 'customer.mobile': mobileRegex }).sort({ createdAt: -1 })
        : [];
      orders = candidates.filter((o) => normalizeMobile(o.customer?.mobile) === customerToken.mobile);

      // Include any session orderNumbers that weren't matched by regex (edge fallback)
      if (Array.isArray(customerToken.orderNumbers) && customerToken.orderNumbers.length > 0) {
        const seenIds = new Set(orders.map((o) => String(o._id)));
        const extraOrders = await Order.find({
          orderNumber: { $in: customerToken.orderNumbers }
        }).sort({ createdAt: -1 });
        for (const extra of extraOrders) {
          if (!seenIds.has(String(extra._id)) && normalizeMobile(extra.customer?.mobile) === customerToken.mobile) {
            orders.push(extra);
          }
        }
      }
    } else if (Array.isArray(customerToken.orderNumbers) && customerToken.orderNumbers.length > 0) {
      orders = await Order.find({
        orderNumber: { $in: customerToken.orderNumbers }
      }).sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      scope: customerToken.scope,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/orders/lookup/:orderNumber
// @desc    Protected order lookup for verified customer or Admin only
router.get('/lookup/:orderNumber', async (req, res) => {
  try {
    const cleanOrderNum = String(req.params.orderNumber || '').trim();
    const order = await Order.findOne({
      orderNumber: new RegExp(`^${escapeRegex(cleanOrderNum)}$`, 'i')
    });

    if (!order) {
      // Do not differentiate unverified lookup too starkly, or require auth first
      const customerToken = decodeCustomerTokenFromReq(req);
      const admin = await decodeAdminFromReq(req);
      if (!customerToken && !admin) {
        return res.status(401).json({
          success: false,
          requiresVerification: true,
          message: 'Please verify your mobile number to view this order'
        });
      }
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const admin = await decodeAdminFromReq(req);
    const customerToken = decodeCustomerTokenFromReq(req);

    if (!admin && !canCustomerAccessOrder(customerToken, order)) {
      return res.status(403).json({
        success: false,
        requiresVerification: true,
        message: 'Verification required: please confirm your Order ID and mobile number to view this order'
      });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/orders/admin/all
// @desc    Admin view all orders with filtering and search
router.get('/admin/all', protectAdmin, async (req, res) => {
  try {
    const { status, paymentStatus, search, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status && status !== 'all') query.orderStatus = status;
    if (paymentStatus && paymentStatus !== 'all') query.paymentStatus = paymentStatus;

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { orderNumber: searchRegex },
        { 'customer.name': searchRegex },
        { 'customer.mobile': searchRegex }
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
      currentPage: pageNum,
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status (Admin)
router.put('/:id/status', protectAdmin, async (req, res) => {
  try {
    const { orderStatus, paymentStatus, cancellationReason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Handle cancellation and restore stock
    if (orderStatus === 'cancelled' && order.orderStatus !== 'cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, totalSold: -item.quantity }
        });
      }
      order.cancellationReason = cancellationReason || 'Cancelled by Store Admin';
    }

    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
      order.paymentDetails = order.paymentDetails || {};
      if (paymentStatus === 'paid') {
        if ((!orderStatus || orderStatus === 'pending') && order.orderStatus === 'pending') {
          order.orderStatus = 'confirmed';
        }
        order.paymentDetails.paidAt = order.paymentDetails.paidAt || new Date();
        order.paymentDetails.rejectedAt = undefined;
        order.paymentDetails.verifiedBy = req.admin?.email || 'admin';
        await Payment.updateMany(
          { order: order._id },
          { $set: { paymentStatus: 'successful', verifiedAt: new Date(), verifiedBy: req.admin?.email || 'admin' } }
        );
      } else if (paymentStatus === 'rejected') {
        if ((!orderStatus || orderStatus === 'confirmed') && order.orderStatus === 'confirmed') {
          order.orderStatus = 'pending';
        }
        order.paymentDetails.rejectedAt = new Date();
        order.paymentDetails.verifiedBy = req.admin?.email || 'admin';
        await Payment.updateMany(
          { order: order._id },
          { $set: { paymentStatus: 'rejected', verifiedBy: req.admin?.email || 'admin' } }
        );
      }
    }

    await order.save();
    res.json({ success: true, message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/orders/:id/tracking
// @desc    Update order shipping tracking details (Admin)
router.put('/:id/tracking', protectAdmin, async (req, res) => {
  try {
    const { carrier, trackingNumber, notes } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.trackingDetails = {
      carrier: carrier || '',
      trackingNumber: trackingNumber || '',
      notes: notes || ''
    };

    if (trackingNumber && order.orderStatus === 'pending') {
      order.orderStatus = 'shipped';
    }

    await order.save();
    res.json({ success: true, message: 'Tracking details updated', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
