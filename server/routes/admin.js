const express = require('express');
const router = express.Router();
const Vendor = require('../models/Vendor');
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// All routes are admin only
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get('/dashboard', async (req, res) => {
  try {
    // Overall stats
    const totalVendors = await Vendor.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'customer' });

    // Revenue stats
    const revenueStats = await Order.aggregate([
      {
        $match: { 'payment.status': 'paid' }
      },
      {
        $unwind: '$items'
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$pricing.total' },
          platformRevenue: { $sum: '$items.platformCommission' },
          vendorRevenue: { $sum: '$items.vendorEarning' }
        }
      }
    ]);

    const revenue = revenueStats[0] || {
      totalRevenue: 0,
      platformRevenue: 0,
      vendorRevenue: 0
    };

    // Monthly revenue chart data
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          'payment.status': 'paid'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$pricing.total' },
          orders: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Pending vendor approvals
    const pendingVendors = await Vendor.find({ verificationStatus: 'pending' })
      .populate('user', 'name email')
      .limit(10);

    // Recent transactions
    const recentTransactions = await Transaction.find()
      .populate('user', 'name')
      .populate('vendor', 'businessName')
      .sort('-createdAt')
      .limit(10);

    // Top vendors by revenue
    const topVendors = await Vendor.find()
      .sort('-stats.totalRevenue')
      .limit(10)
      .select('businessName stats earnings');

    // Top products by sales
    const topProducts = await Product.find()
      .sort('-stats.sales')
      .limit(10)
      .populate('vendor', 'businessName')
      .select('name price stats');

    res.json({
      success: true,
      data: {
        overview: {
          totalVendors,
          totalProducts,
          totalOrders,
          totalCustomers,
          ...revenue
        },
        monthlyRevenue,
        pendingVendors,
        recentTransactions,
        topVendors,
        topProducts
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/admin/vendors
// @desc    Get all vendors with filters
// @access  Private (Admin)
router.get('/vendors', async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;

    const query = {};
    
    if (status) {
      query.verificationStatus = status;
    }

    if (search) {
      query.$or = [
        { businessName: { $regex: search, $options: 'i' } },
        { businessNameArabic: { $regex: search, $options: 'i' } },
        { 'commercialRegistration.number': { $regex: search, $options: 'i' } }
      ];
    }

    const vendors = await Vendor.find(query)
      .populate('user', 'name email phone')
      .sort('-createdAt')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Vendor.countDocuments(query);

    res.json({
      success: true,
      count: vendors.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: vendors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/admin/vendors/:id/verify
// @desc    Approve or reject vendor
// @access  Private (Admin)
router.put('/vendors/:id/verify', async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    vendor.verificationStatus = status;
    vendor.isVerified = status === 'approved';

    if (status === 'rejected' && rejectionReason) {
      vendor.rejectionReason = rejectionReason;
    }

    await vendor.save();

    res.json({
      success: true,
      data: vendor,
      message: `Vendor ${status === 'approved' ? 'approved' : 'rejected'} successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/admin/vendors/:id/commission
// @desc    Update vendor commission rate
// @access  Private (Admin)
router.put('/vendors/:id/commission', async (req, res) => {
  try {
    const { commissionRate } = req.body;

    if (commissionRate < 0 || commissionRate > 30) {
      return res.status(400).json({
        success: false,
        message: 'Commission rate must be between 0 and 30'
      });
    }

    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      { commissionRate },
      { new: true }
    );

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    res.json({
      success: true,
      data: vendor
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/admin/transactions
// @desc    Get all transactions
// @access  Private (Admin)
router.get('/transactions', async (req, res) => {
  try {
    const { type, status, page = 1, limit = 50 } = req.query;

    const query = {};
    
    if (type) query.type = type;
    if (status) query.status = status;

    const transactions = await Transaction.find(query)
      .populate('user', 'name email')
      .populate('vendor', 'businessName')
      .sort('-createdAt')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Transaction.countDocuments(query);

    res.json({
      success: true,
      count: transactions.length,
      total,
      data: transactions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/admin/transactions/:id/approve
// @desc    Approve payout request
// @access  Private (Admin)
router.post('/transactions/:id/approve', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction || transaction.type !== 'withdrawal') {
      return res.status(404).json({
        success: false,
        message: 'Withdrawal transaction not found'
      });
    }

    transaction.status = 'completed';
    await transaction.save();

    // Update vendor earnings
    const Vendor = require('../models/Vendor');
    await Vendor.findByIdAndUpdate(transaction.vendor, {
      $inc: { 'earnings.withdrawn': transaction.amount }
    });

    res.json({
      success: true,
      message: 'Payout approved successfully',
      data: transaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
