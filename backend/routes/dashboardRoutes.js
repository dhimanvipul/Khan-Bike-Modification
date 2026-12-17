const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const Appointment = require('../models/Appointment');
const Enquiry = require('../models/Enquiry');
const Payment = require('../models/Payment');
const { protectAdmin } = require('../middleware/auth');

// @route   GET /api/dashboard/stats
// @desc    Get real database-backed metrics for the admin dashboard
router.get('/stats', protectAdmin, async (req, res) => {
  try {
    const [
      totalProducts,
      activeProducts,
      allProducts,
      totalOrders,
      pendingOrders,
      confirmedOrders,
      paidOrders,
      totalPayments,
      pendingAppointments,
      upcomingAppointments,
      newEnquiries,
      recentOrders,
      recentAppointments
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.find().select('stock lowStockThreshold name'),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'pending' }),
      Order.countDocuments({ orderStatus: 'confirmed' }),
      Order.find({ paymentStatus: 'paid' }).select('finalTotal'),
      Payment.countDocuments({ paymentStatus: 'successful' }),
      Appointment.countDocuments({ status: 'requested' }),
      Appointment.countDocuments({ status: { $in: ['approved', 'rescheduled'] } }),
      Enquiry.countDocuments({ status: 'new' }),
      Order.find().sort({ createdAt: -1 }).limit(5),
      Appointment.find().sort({ createdAt: -1 }).limit(5).populate('service', 'name')
    ]);

    // Calculate low-stock products
    const lowStockProducts = allProducts.filter(p => p.stock <= (p.lowStockThreshold || 3));

    // Calculate total recorded sales
    const totalRecordedSales = paidOrders.reduce((sum, order) => sum + (order.finalTotal || 0), 0);

    res.json({
      success: true,
      stats: {
        products: {
          total: totalProducts,
          active: activeProducts,
          lowStockCount: lowStockProducts.length,
          lowStockItems: lowStockProducts.slice(0, 5)
        },
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          confirmed: confirmedOrders,
          totalSales: totalRecordedSales
        },
        payments: {
          successfulTransactions: totalPayments
        },
        appointments: {
          pending: pendingAppointments,
          upcoming: upcomingAppointments
        },
        enquiries: {
          newCount: newEnquiries
        },
        recentOrders,
        recentAppointments
      }
    });
  } catch (error) {
    console.error('[Dashboard Stats Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
