const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      billingAddress,
      paymentMethod
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No order items'
      });
    }

    // Process each item and calculate earnings
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product).populate('vendor');
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.product}`
        });
      }

      // Check stock
      if (product.stock.trackInventory && product.stock.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name.en}`
        });
      }

      const itemPrice = product.price.sale || product.price.regular;
      const itemTotal = itemPrice * item.quantity;
      
      // Calculate commission
      const commissionRate = product.vendor.commissionRate / 100;
      const platformCommission = itemTotal * commissionRate;
      const vendorEarning = itemTotal - platformCommission;

      orderItems.push({
        product: product._id,
        vendor: product.vendor._id,
        name: product.name.en,
        nameAr: product.name.ar,
        image: product.images[0]?.url,
        sku: product.sku,
        quantity: item.quantity,
        price: itemPrice,
        variant: item.variant,
        vendorEarning,
        platformCommission
      });

      subtotal += itemTotal;

      // Update stock
      if (product.stock.trackInventory) {
        product.stock.quantity -= item.quantity;
        product.stats.sales += item.quantity;
        await product.save();
      }
    }

    // Calculate totals
    const tax = subtotal * 0.15; // 15% VAT
    const shipping = 25; // Fixed for now
    const total = subtotal + tax + shipping;

    // Create order
    const order = await Order.create({
      customer: req.user.id,
      items: orderItems,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      payment: {
        method: paymentMethod,
        status: paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending'
      },
      pricing: {
        subtotal,
        shipping,
        tax,
        total
      },
      timeline: [{
        status: 'pending',
        message: 'Order placed successfully'
      }]
    });

    // Populate the order
    await order.populate([
      { path: 'customer', select: 'name email phone' },
      { path: 'items.product', select: 'name images' },
      { path: 'items.vendor', select: 'businessName' }
    ]);

    // Send real-time notification to vendors
    const io = req.app.get('socketio');
    order.items.forEach(item => {
      io.to(`vendor-${item.vendor}`).emit('new-order', {
        orderId: order._id,
        orderNumber: order.orderNumber
      });
    });

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/orders
// @desc    Get orders (customer sees own, vendor sees their items, admin sees all)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'customer') {
      query.customer = req.user.id;
    } else if (req.user.role === 'vendor') {
      const vendor = await Vendor.findOne({ user: req.user.id });
      query['items.vendor'] = vendor._id;
    }

    const orders = await Order.find(query)
      .populate('customer', 'name email phone')
      .populate('items.product', 'name images')
      .populate('items.vendor', 'businessName')
      .sort('-createdAt')
      .limit(50);

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone avatar')
      .populate('items.product', 'name images')
      .populate('items.vendor', 'businessName logo contactInfo');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Authorization check
    if (req.user.role === 'customer' && order.customer._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private (Vendor/Admin)
router.put('/:id/status', protect, authorize('vendor', 'admin'), async (req, res) => {
  try {
    const { status, itemId } = req.body;
    
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (itemId) {
      // Update specific item status (vendor updating their item)
      const item = order.items.id(itemId);
      if (item) {
        item.vendorStatus = status;
        
        // Add to timeline
        order.timeline.push({
          status,
          message: `Item ${item.name} status updated to ${status}`,
          by: req.user.id
        });
      }
    } else {
      // Update entire order status (admin)
      order.status = status;
      
      order.timeline.push({
        status,
        message: `Order status updated to ${status}`,
        by: req.user.id
      });
    }

    await order.save();

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
