const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  businessName: {
    type: String,
    required: [true, 'Please add business name'],
    trim: true
  },
  businessNameArabic: {
    type: String,
    required: [true, 'Please add Arabic business name'],
    trim: true
  },
  commercialRegistration: {
    number: {
      type: String,
      required: [true, 'Please add CR number'],
      unique: true
    },
    expiryDate: Date,
    document: String
  },
  vatNumber: {
    type: String,
    required: [true, 'Please add VAT number']
  },
  description: {
    en: String,
    ar: String
  },
  logo: String,
  banner: String,
  category: {
    type: String,
    required: true,
    enum: ['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports', 'Food', 'Books', 'Toys', 'Other']
  },
  businessAddress: {
    street: String,
    city: {
      type: String,
      required: true
    },
    region: {
      type: String,
      required: true,
      enum: ['Riyadh', 'Makkah', 'Madinah', 'Eastern Province', 'Asir', 'Tabuk', 'Qassim', 'Hail', 'Northern Borders', 'Jazan', 'Najran', 'Al Bahah', 'Al Jouf']
    },
    zipCode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  contactInfo: {
    email: String,
    phone: String,
    whatsapp: String,
    website: String
  },
  bankDetails: {
    bankName: String,
    accountName: String,
    iban: String,
    accountNumber: String
  },
  subscriptionPlan: {
    type: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free'
    },
    startDate: Date,
    endDate: Date,
    price: Number,
    features: [String]
  },
  commissionRate: {
    type: Number,
    default: 15, // 15% default commission
    min: 0,
    max: 30
  },
  stats: {
    totalProducts: { type: Number, default: 0 },
    totalSales: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 }
  },
  earnings: {
    pending: { type: Number, default: 0 },
    available: { type: Number, default: 0 },
    withdrawn: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  rejectionReason: String,
  isFeatured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  settings: {
    autoAcceptOrders: { type: Boolean, default: false },
    processingTime: { type: Number, default: 24 }, // hours
    minOrderAmount: { type: Number, default: 0 },
    allowReturns: { type: Boolean, default: true },
    returnWindow: { type: Number, default: 14 } // days
  }
}, {
  timestamps: true
});

// Update user role when vendor is created
vendorSchema.post('save', async function() {
  const User = mongoose.model('User');
  await User.findByIdAndUpdate(this.user, {
    role: 'vendor',
    vendorProfile: this._id
  });
});

module.exports = mongoose.model('Vendor', vendorSchema);
