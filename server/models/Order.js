const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true
    },
    name: String,
    nameAr: String,
    image: String,
    sku: String,
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true
    },
    variant: String,
    vendorStatus: {
      type: String,
      enum: ['pending', 'accepted', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending'
    },
    vendorEarning: Number, // After commission deduction
    platformCommission: Number
  }],
  shippingAddress: {
    fullName: String,
    phone: String,
    street: String,
    city: String,
    region: String,
    zipCode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  billingAddress: {
    fullName: String,
    phone: String,
    street: String,
    city: String,
    region: String,
    zipCode: String
  },
  payment: {
    method: {
      type: String,
      enum: ['card', 'mada', 'apple_pay', 'stc_pay', 'cash_on_delivery'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    transactionId: String,
    paidAt: Date,
    refundedAt: Date,
    refundAmount: Number
  },
  pricing: {
    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 0 },
    tax: { type: Number, default: 0 }, // 15% VAT
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true }
  },
  coupon: {
    code: String,
    discountAmount: Number
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'pending'
  },
  tracking: {
    carrier: String,
    trackingNumber: String,
    estimatedDelivery: Date,
    actualDelivery: Date
  },
  timeline: [{
    status: String,
    message: String,
    date: { type: Date, default: Date.now },
    by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  notes: {
    customer: String,
    vendor: String,
    admin: String
  },
  rating: {
    value: Number,
    comment: String,
    date: Date
  },
  cancellation: {
    reason: String,
    cancelledBy: {
      type: String,
      enum: ['customer', 'vendor', 'admin']
    },
    cancelledAt: Date
  }
}, {
  timestamps: true
});

// Generate order number before saving
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const count = await this.constructor.countDocuments();
    this.orderNumber = `ORD-${Date.now()}-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Update vendor earnings and stats
orderSchema.post('save', async function() {
  const Vendor = mongoose.model('Vendor');
  
  // Group items by vendor
  const vendorItems = {};
  this.items.forEach(item => {
    const vendorId = item.vendor.toString();
    if (!vendorItems[vendorId]) {
      vendorItems[vendorId] = {
        earning: 0,
        orders: new Set()
      };
    }
    vendorItems[vendorId].earning += item.vendorEarning || 0;
    vendorItems[vendorId].orders.add(this._id.toString());
  });
  
  // Update each vendor
  for (const [vendorId, data] of Object.entries(vendorItems)) {
    const updateData = {};
    
    if (this.payment.status === 'paid') {
      updateData['$inc'] = {
        'earnings.pending': data.earning,
        'earnings.total': data.earning,
        'stats.totalOrders': 1,
        'stats.totalRevenue': data.earning
      };
    }
    
    if (Object.keys(updateData).length > 0) {
      await Vendor.findByIdAndUpdate(vendorId, updateData);
    }
  }
});

module.exports = mongoose.model('Order', orderSchema);
