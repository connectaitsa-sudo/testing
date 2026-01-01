const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

// @route   POST /api/payments/create-intent
// @desc    Create payment intent for Stripe
// @access  Private
router.post('/create-intent', protect, async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.customer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.pricing.total * 100), // Convert to cents
      currency: 'sar',
      metadata: {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber
      }
    });

    res.json({
      success: true,
      clientSecret: paymentIntent.client_secret
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/payments/webhook
// @desc    Handle payment webhook
// @access  Public (Stripe webhook)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    
    // Update order
    const order = await Order.findById(paymentIntent.metadata.orderId);
    if (order) {
      order.payment.status = 'paid';
      order.payment.transactionId = paymentIntent.id;
      order.payment.paidAt = new Date();
      order.status = 'confirmed';
      
      order.timeline.push({
        status: 'confirmed',
        message: 'Payment received successfully'
      });
      
      await order.save();

      // Create transaction record
      await Transaction.create({
        type: 'order',
        amount: order.pricing.total,
        status: 'completed',
        user: order.customer,
        order: order._id,
        description: `Payment for order ${order.orderNumber}`,
        metadata: {
          paymentMethod: 'card',
          transactionId: paymentIntent.id
        }
      });
    }
  }

  res.json({ received: true });
});

// @route   POST /api/payments/vendor-payout
// @desc    Request vendor payout
// @access  Private (Vendor)
router.post('/vendor-payout', protect, async (req, res) => {
  try {
    const { amount } = req.body;
    
    const vendor = await Vendor.findOne({ user: req.user.id });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor profile not found'
      });
    }

    // Check available balance
    if (vendor.earnings.available < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient available balance'
      });
    }

    // Minimum payout amount
    if (amount < 100) {
      return res.status(400).json({
        success: false,
        message: 'Minimum payout amount is 100 SAR'
      });
    }

    // Create payout transaction
    const transaction = await Transaction.create({
      type: 'withdrawal',
      amount,
      status: 'pending',
      vendor: vendor._id,
      user: req.user.id,
      description: `Payout request for ${amount} SAR`
    });

    // Update vendor earnings
    vendor.earnings.available -= amount;
    await vendor.save();

    res.json({
      success: true,
      message: 'Payout request submitted successfully. Will be processed within 3-5 business days.',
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
