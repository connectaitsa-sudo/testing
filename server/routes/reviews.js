const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// @route   POST /api/reviews
// @desc    Create review
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { product, vendor, orderId, rating, comment, images } = req.body;

    // Check if user has purchased the product
    const order = await Order.findOne({
      _id: orderId,
      customer: req.user.id,
      'items.product': product,
      status: 'delivered'
    });

    const isVerifiedPurchase = !!order;

    const review = await Review.create({
      product,
      vendor,
      customer: req.user.id,
      order: orderId,
      rating,
      comment,
      images,
      isVerifiedPurchase
    });

    res.status(201).json({
      success: true,
      data: review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
