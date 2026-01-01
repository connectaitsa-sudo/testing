const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
    required: true
  },
  name: {
    en: {
      type: String,
      required: [true, 'Please add product name in English']
    },
    ar: {
      type: String,
      required: [true, 'Please add product name in Arabic']
    }
  },
  description: {
    en: String,
    ar: String
  },
  slug: {
    type: String,
    unique: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  subcategory: String,
  images: [{
    url: String,
    alt: String,
    isPrimary: Boolean
  }],
  price: {
    regular: {
      type: Number,
      required: [true, 'Please add regular price']
    },
    sale: Number,
    currency: {
      type: String,
      default: 'SAR'
    }
  },
  cost: {
    type: Number,
    required: true // Vendor's cost for profit calculation
  },
  sku: {
    type: String,
    unique: true,
    required: true
  },
  barcode: String,
  stock: {
    quantity: {
      type: Number,
      required: true,
      default: 0
    },
    lowStockThreshold: {
      type: Number,
      default: 10
    },
    trackInventory: {
      type: Boolean,
      default: true
    }
  },
  variants: [{
    name: String, // e.g., "Color", "Size"
    options: [String], // e.g., ["Red", "Blue"], ["S", "M", "L"]
    price: Number,
    sku: String,
    stock: Number
  }],
  specifications: [{
    key: String,
    value: String,
    keyAr: String,
    valueAr: String
  }],
  shipping: {
    weight: Number, // kg
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      unit: { type: String, default: 'cm' }
    },
    freeShipping: { type: Boolean, default: false },
    shippingCost: Number
  },
  seo: {
    metaTitle: { en: String, ar: String },
    metaDescription: { en: String, ar: String },
    keywords: [String]
  },
  tags: [String],
  isFeatured: {
    type: Boolean,
    default: false
  },
  featuredUntil: Date,
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  reviews: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review'
  }],
  stats: {
    views: { type: Number, default: 0 },
    sales: { type: Number, default: 0 },
    wishlistCount: { type: Number, default: 0 },
    cartAdditions: { type: Number, default: 0 }
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'out_of_stock', 'discontinued'],
    default: 'draft'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Generate slug before saving
productSchema.pre('save', function(next) {
  if (this.name && this.name.en && !this.slug) {
    this.slug = this.name.en.toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim() + '-' + Date.now();
  }
  next();
});

// Update vendor stats
productSchema.post('save', async function() {
  const Vendor = mongoose.model('Vendor');
  const totalProducts = await this.constructor.countDocuments({ vendor: this.vendor });
  await Vendor.findByIdAndUpdate(this.vendor, {
    'stats.totalProducts': totalProducts
  });
});

module.exports = mongoose.model('Product', productSchema);
