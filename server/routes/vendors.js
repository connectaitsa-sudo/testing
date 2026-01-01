const express = require('express');
const router = express.Router();
const Vendor = require('../models/Vendor');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/vendors/register
// @desc    Register as vendor
// @access  Private
router.post('/register', protect, async (req, res) => {
  try {
    // Check if user already has vendor profile
    const existingVendor = await Vendor.findOne({ user: req.user.id });
    if (existingVendor) {
      return res.status(400).json({
        success: false,
        message: 'You already have a vendor profile'
      });
    }

    const vendorData = {
      ...req.body,
      user: req.user.id
    };

    const vendor = await Vendor.create(vendorData);

    res.status(201).json({
      success: true,
      data: vendor,
      message: 'Vendor registration submitted. Awaiting admin approval.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/vendors/me
// @desc    Get my vendor profile
// @access  Private (Vendor)
router.get('/me', protect, authorize('vendor', 'admin'), async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user.id });
    
    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor profile not found'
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

// @route   GET /api/vendors/dashboard
// @desc    Get vendor dashboard stats
// @access  Private (Vendor)
router.get('/dashboard', protect, authorize('vendor'), async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user.id });
    
    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor profile not found'
      });
    }

    // Get recent orders
    const recentOrders = await Order.find({
      'items.vendor': vendor._id
    })
    .sort('-createdAt')
    .limit(10)
    .populate('customer', 'name email');

    // Get top products
    const topProducts = await Product.find({ vendor: vendor._id })
      .sort('-stats.sales')
      .limit(5)
      .select('name price stats');

    // Calculate monthly revenue
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);

    const monthlyOrders = await Order.aggregate([
      {
        $match: {
          'items.vendor': vendor._id,
          createdAt: { $gte: currentMonth },
          'payment.status': 'paid'
        }
      },
      {
        $unwind: '$items'
      },
      {
        $match: {
          'items.vendor': vendor._id
        }
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$items.vendorEarning' },
          orders: { $sum: 1 }
        }
      }
    ]);

    const monthlyStats = monthlyOrders[0] || { revenue: 0, orders: 0 };

    res.json({
      success: true,
      data: {
        vendor: {
          name: vendor.businessName,
          isVerified: vendor.isVerified,
          rating: vendor.stats.averageRating,
          subscriptionPlan: vendor.subscriptionPlan.type
        },
        stats: vendor.stats,
        earnings: vendor.earnings,
        monthlyStats,
        recentOrders,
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

// @route   PUT /api/vendors/me
// @desc    Update vendor profile
// @access  Private (Vendor)
router.put('/me', protect, authorize('vendor'), async (req, res) => {
  try {
    const vendor = await Vendor.findOneAndUpdate(
      { user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor profile not found'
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

// @route   GET /api/vendors/:id
// @desc    Get vendor by ID (Public profile)
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id)
      .populate('user', 'name avatar');

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    // Get vendor products
    const products = await Product.find({
      vendor: vendor._id,
      status: 'active'
    })
    .limit(12)
    .select('name price images rating');

    res.json({
      success: true,
      data: {
        vendor,
        products
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
