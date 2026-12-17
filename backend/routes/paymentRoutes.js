const express = require('express');
const fs = require('fs');
const router = express.Router();
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const upload = require('../middleware/upload');
const { submissionLimiter } = require('../middleware/rateLimiter');
const {
  protectAdmin,
  decodeCustomerTokenFromReq,
  decodeAdminFromReq,
  canCustomerAccessOrder
} = require('../middleware/auth');

const requireCustomerOrAdminToken = async (req, res, next) => {
  const admin = await decodeAdminFromReq(req);
  if (admin) {
    req.verifiedAdmin = admin;
    return next();
  }
  const customerToken = decodeCustomerTokenFromReq(req);
  if (customerToken) {
    req.verifiedCustomerToken = customerToken;
    return next();
  }
  return res.status(401).json({
    success: false,
    message: 'Order verification required before submitting payment proof'
  });
};

// @route   POST /api/payments/submit-utr
// @desc    Customer submits UPI UTR / transaction reference for an existing order (keeps status Pending until Admin verifies)
router.post('/submit-utr', submissionLimiter, requireCustomerOrAdminToken, async (req, res) => {
  try {
    const { orderNumber, transactionRef } = req.body;
    const cleanRef = String(transactionRef || '').trim();

    if (!orderNumber || !cleanRef) {
      return res.status(400).json({ success: false, message: 'Order number and UTR / transaction reference are required' });
    }

    const order = await Order.findOne({ orderNumber: String(orderNumber).trim() });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!req.verifiedAdmin && !canCustomerAccessOrder(req.verifiedCustomerToken, order)) {
      return res.status(403).json({ success: false, message: 'Not authorized to update payment proof for this order' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Payment for this order is already verified' });
    }

    order.paymentDetails = order.paymentDetails || {};
    order.paymentDetails.upiTransactionRef = cleanRef;
    // IMPORTANT: Keep paymentStatus strictly pending (do not auto-approve on UTR submission)
    if (order.paymentStatus === 'rejected') {
      order.paymentStatus = 'pending';
    }
    await order.save();

    await Payment.updateOne(
      { order: order._id },
      {
        $set: {
          gatewayPaymentId: cleanRef,
          paymentStatus: 'pending',
          verificationNote: 'Customer submitted UTR reference; awaiting admin verification'
        }
      }
    );

    res.json({
      success: true,
      message: 'UTR reference recorded. Payment remains Pending until verified by Admin.',
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/payments/upload-screenshot
// @desc    Verified customer uploads UPI payment screenshot for admin verification (never marks paid)
router.post(
  '/upload-screenshot',
  submissionLimiter,
  requireCustomerOrAdminToken,
  upload.single('image'),
  async (req, res) => {
    try {
      const { orderNumber, transactionRef } = req.body;
      if (!orderNumber || !req.file) {
        return res.status(400).json({
          success: false,
          message: 'Order number and payment screenshot image are required'
        });
      }

      const order = await Order.findOne({ orderNumber: String(orderNumber).trim() });
      if (!order) {
        if (req.file.path && !req.file.path.startsWith('http')) {
          fs.unlink(req.file.path, () => {});
        }
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      if (!req.verifiedAdmin && !canCustomerAccessOrder(req.verifiedCustomerToken, order)) {
        if (req.file.path && !req.file.path.startsWith('http')) {
          fs.unlink(req.file.path, () => {});
        }
        return res.status(403).json({ success: false, message: 'Not authorized to upload proof for this order' });
      }

      if (order.paymentStatus === 'paid') {
        return res.status(400).json({ success: false, message: 'Payment for this order is already verified' });
      }

      const imageUrl =
        req.file.path && req.file.path.startsWith('http')
          ? req.file.path
          : `/uploads/${req.file.filename}`;

      order.paymentDetails = order.paymentDetails || {};
      order.paymentDetails.screenshotUrl = imageUrl;
      if (transactionRef && String(transactionRef).trim()) {
        order.paymentDetails.upiTransactionRef = String(transactionRef).trim();
      }
      if (order.paymentStatus === 'rejected') {
        order.paymentStatus = 'pending';
      }
      await order.save();

      await Payment.updateOne(
        { order: order._id },
        {
          $set: {
            paymentStatus: 'pending',
            verificationNote: 'Customer uploaded payment screenshot; awaiting admin verification'
          }
        }
      );

      res.json({
        success: true,
        message: 'Payment screenshot uploaded. Status remains Pending until verified by Admin.',
        screenshotUrl: imageUrl,
        order
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

// @route   GET /api/payments/admin/whatsapp-orders
// @desc    Get orders for manual WhatsApp / UPI payment verification (Admin)
router.get('/admin/whatsapp-orders', protectAdmin, async (req, res) => {
  try {
    const { status = 'all', orderStatus = 'all', search = '' } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.paymentStatus = status;
    }

    if (orderStatus && orderStatus !== 'all') {
      query.orderStatus = orderStatus;
    }

    if (search && String(search).trim() !== '') {
      const cleanSearch = String(search).trim();
      query.$or = [
        { orderNumber: { $regex: cleanSearch, $options: 'i' } },
        { 'customer.mobile': { $regex: cleanSearch, $options: 'i' } },
        { 'customer.name': { $regex: cleanSearch, $options: 'i' } }
      ];
    }

    const [orders, pendingCount, paidCount, rejectedCount] = await Promise.all([
      Order.find(query).sort({ createdAt: -1 }).limit(150),
      Order.countDocuments({ paymentStatus: 'pending' }),
      Order.countDocuments({ paymentStatus: 'paid' }),
      Order.countDocuments({ paymentStatus: 'rejected' })
    ]);

    res.json({
      success: true,
      counts: {
        pending: pendingCount,
        paid: paidCount,
        rejected: rejectedCount
      },
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/payments/admin/verify-whatsapp
// @desc    Manually approve or reject a WhatsApp / UPI order payment (Admin)
router.post('/admin/verify-whatsapp', protectAdmin, async (req, res) => {
  try {
    const { orderId, orderNumber, action, transactionRef = '', note = '' } = req.body;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Action must be "approve" or "reject"' });
    }

    const order = orderId
      ? await Order.findById(orderId)
      : await Order.findOne({ orderNumber });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.paymentDetails = order.paymentDetails || {};
    const adminEmail = req.admin?.email || 'admin';
    const cleanRef = transactionRef.trim();
    const cleanNote = note.trim();

    if (action === 'approve') {
      order.paymentStatus = 'paid';
      if (order.orderStatus === 'pending') {
        order.orderStatus = 'confirmed';
      }
      order.paymentDetails.paidAt = new Date();
      order.paymentDetails.rejectedAt = undefined;
      if (cleanRef) order.paymentDetails.upiTransactionRef = cleanRef;
      order.paymentDetails.verificationNote = cleanNote || 'Manually verified via WhatsApp/UPI payment screenshot';
      order.paymentDetails.verifiedBy = adminEmail;
      await order.save();

      const existingPayment = await Payment.findOne({ order: order._id });
      if (existingPayment) {
        existingPayment.paymentStatus = 'successful';
        existingPayment.gatewayPaymentId = cleanRef || existingPayment.gatewayPaymentId || 'WA-UPI-VERIFIED';
        existingPayment.verificationMethod = 'manual_whatsapp_upi';
        existingPayment.verificationNote = order.paymentDetails.verificationNote;
        existingPayment.verifiedBy = adminEmail;
        existingPayment.verifiedAt = new Date();
        await existingPayment.save();
      } else {
        await Payment.create({
          order: order._id,
          orderNumber: order.orderNumber,
          gatewayName: 'WhatsApp UPI',
          gatewayOrderId: order.orderNumber,
          gatewayPaymentId: cleanRef || 'WA-UPI-VERIFIED',
          amount: order.finalTotal,
          currency: 'INR',
          paymentStatus: 'successful',
          verificationMethod: 'manual_whatsapp_upi',
          verificationNote: order.paymentDetails.verificationNote,
          verifiedBy: adminEmail,
          verifiedAt: new Date()
        });
      }

      return res.json({
        success: true,
        message: `Order #${order.orderNumber} marked as Paid and Confirmed`,
        order
      });
    }

    // Reject flow
    order.paymentStatus = 'rejected';
    if (order.orderStatus === 'confirmed') {
      order.orderStatus = 'pending';
    }
    order.paymentDetails.rejectedAt = new Date();
    if (cleanRef) order.paymentDetails.upiTransactionRef = cleanRef;
    order.paymentDetails.verificationNote = cleanNote || 'Payment rejected during manual verification';
    order.paymentDetails.verifiedBy = adminEmail;
    await order.save();

    const existingPayment = await Payment.findOne({ order: order._id });
    if (existingPayment) {
      existingPayment.paymentStatus = 'rejected';
      if (cleanRef) existingPayment.gatewayPaymentId = cleanRef;
      existingPayment.verificationMethod = 'manual_whatsapp_upi';
      existingPayment.verificationNote = order.paymentDetails.verificationNote;
      existingPayment.verifiedBy = adminEmail;
      await existingPayment.save();
    } else {
      await Payment.create({
        order: order._id,
        orderNumber: order.orderNumber,
        gatewayName: 'WhatsApp UPI',
        gatewayOrderId: order.orderNumber,
        gatewayPaymentId: cleanRef || 'WA-UPI-REJECTED',
        amount: order.finalTotal,
        currency: 'INR',
        paymentStatus: 'rejected',
        verificationMethod: 'manual_whatsapp_upi',
        verificationNote: order.paymentDetails.verificationNote,
        verifiedBy: adminEmail
      });
    }

    return res.json({
      success: true,
      message: `Payment for Order #${order.orderNumber} marked as Rejected`,
      order
    });
  } catch (error) {
    console.error('[WhatsApp Payment Verification Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/payments/admin/all
// @desc    View all recorded payment transactions (Admin)
router.get('/admin/all', protectAdmin, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('order', 'orderNumber customer fulfilmentType finalTotal')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
