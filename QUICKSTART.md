# 🚀 Quick Start Guide

Get your Saudi Marketplace platform running in **under 15 minutes**!

## Prerequisites Checklist
- [ ] Node.js 18+ installed ([Download](https://nodejs.org/))
- [ ] MongoDB installed OR MongoDB Atlas account ([Get Free](https://www.mongodb.com/cloud/atlas))
- [ ] Code editor (VS Code recommended)
- [ ] Terminal/Command prompt

## Step 1: Clone & Install (3 minutes)

```bash
# Clone the repository
git clone <your-repo-url>
cd saudi-marketplace-platform

# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

## Step 2: Environment Setup (2 minutes)

**Backend Environment:**
```bash
# Copy example env file
cp .env.example .env

# Edit .env with your text editor
# At minimum, set these:
# MONGODB_URI=mongodb://localhost:27017/saudi_marketplace
# JWT_SECRET=your_random_secret_key_here
```

**Quick .env Setup (Copy-paste this):**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/saudi_marketplace
JWT_SECRET=my_super_secret_jwt_key_12345
JWT_EXPIRE=30d
DEFAULT_COMMISSION_RATE=15
VAT_RATE=15
CLIENT_URL=http://localhost:3000
```

**Frontend Environment:**
```bash
cd client
cp .env.local.example .env.local

# Edit client/.env.local
```

**Quick client/.env.local Setup:**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_NAME=Saudi Marketplace
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Step 3: Start MongoDB (1 minute)

**Option A: Local MongoDB**
```bash
# Start MongoDB service
mongod

# Or on macOS with Homebrew:
brew services start mongodb-community
```

**Option B: MongoDB Atlas (Cloud)**
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

## Step 4: Run the Platform (1 minute)

**Option A: Run Both Servers Together**
```bash
# From root directory
npm run dev
```

**Option B: Run Separately**

Terminal 1 (Backend):
```bash
npm run server
```

Terminal 2 (Frontend):
```bash
npm run client
```

## Step 5: Access the Platform (30 seconds)

**Open in your browser:**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api/health
- **Admin Dashboard**: http://localhost:3000/admin/dashboard
- **Vendor Dashboard**: http://localhost:3000/vendor/dashboard

## Step 6: Create Admin Account (2 minutes)

**Method 1: Using MongoDB Compass or CLI**

```javascript
// Connect to MongoDB
use saudi_marketplace

// Create admin user
db.users.insertOne({
  name: "Admin User",
  email: "admin@example.com",
  phone: "+966501234567",
  password: "$2a$10$X9Zjv8K6kw1jNwKGFf.YyOE6dQGQzz5VHmLJ7V0xqJZqvWP3q.fhO", // "Admin@123"
  role: "admin",
  isActive: true,
  isEmailVerified: true,
  isPhoneVerified: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

**Method 2: Register and Update**
1. Go to http://localhost:3000
2. Register a new account
3. In MongoDB, update the user role:
```javascript
db.users.updateOne(
  { email: "your@email.com" },
  { $set: { role: "admin" } }
)
```

**Default Login:**
- Email: admin@example.com
- Password: Admin@123

## Step 7: Add Sample Data (Optional, 3 minutes)

**Add Categories:**
```javascript
// In MongoDB
db.categories.insertMany([
  {
    name: { en: "Electronics", ar: "الإلكترونيات" },
    slug: "electronics",
    isActive: true,
    isFeatured: true,
    order: 1,
    createdAt: new Date()
  },
  {
    name: { en: "Fashion", ar: "الأزياء" },
    slug: "fashion",
    isActive: true,
    isFeatured: true,
    order: 2,
    createdAt: new Date()
  },
  {
    name: { en: "Home & Garden", ar: "المنزل والحديقة" },
    slug: "home-garden",
    isActive: true,
    isFeatured: true,
    order: 3,
    createdAt: new Date()
  }
])
```

## That's It! 🎉

Your Saudi Marketplace is now running!

## What to Do Next

### 1. Register as a Vendor
- Go to http://localhost:3000/vendor/register
- Fill in business details
- Login as admin to approve the vendor

### 2. Add Your First Product
- Login as vendor
- Go to dashboard
- Click "Add Product"
- Fill in details (Arabic & English)
- Upload images
- Set price and inventory

### 3. Make a Test Order
- Browse products as customer
- Add to cart
- Checkout (use COD for testing)
- See order in vendor dashboard

### 4. Configure Payments (When Ready)
See [Payment Setup Guide](#payment-setup-guide) below

---

## Common Issues & Fixes

### Issue: "Cannot connect to MongoDB"
**Solution:**
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB
mongod
# or
brew services start mongodb-community
```

### Issue: "Port 5000 already in use"
**Solution:**
```bash
# Kill process on port 5000
# On Mac/Linux:
lsof -ti:5000 | xargs kill

# On Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in .env:
PORT=5001
```

### Issue: "Module not found"
**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules
npm install

cd client
rm -rf node_modules
npm install
```

### Issue: Frontend won't start
**Solution:**
```bash
cd client

# Check Node version (need 18+)
node -v

# Clear Next.js cache
rm -rf .next

# Reinstall
npm install

# Try again
npm run dev
```

---

## Payment Setup Guide

### Stripe (Credit Cards)

1. **Sign up**: https://stripe.com
2. **Get Test Keys**:
   - Dashboard → Developers → API keys
   - Copy both keys

3. **Update .env**:
```env
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
```

4. **Update client/.env.local**:
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
```

5. **Test Cards**:
   - Success: 4242 4242 4242 4242
   - Decline: 4000 0000 0000 0002
   - Any future expiry date
   - Any 3-digit CVC

### Test the Platform

1. **Create test order**
2. **Use test card**: 4242 4242 4242 4242
3. **Check webhook** received at:
   - http://localhost:5000/api/payments/webhook

**For production**, see [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## Useful Commands

```bash
# Start both servers
npm run dev

# Start backend only
npm run server

# Start frontend only
cd client && npm run dev

# Build frontend for production
cd client && npm run build

# Start production server
npm start

# View backend logs
npm run server | grep -i error

# Check API health
curl http://localhost:5000/api/health

# MongoDB shell
mongosh
use saudi_marketplace
db.users.find()
```

---

## Development Tips

### Hot Reload
- Backend: Nodemon automatically restarts on file changes
- Frontend: Next.js hot reloads on save

### Debug Mode
Add to .env:
```env
DEBUG=true
LOG_LEVEL=debug
```

### API Testing
Use tools like:
- [Postman](https://www.postman.com/)
- [Insomnia](https://insomnia.rest/)
- Thunder Client (VS Code extension)

**Example API Request:**
```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+966501234567",
    "password": "Test@123"
  }'
```

---

## Project Structure

```
saudi-marketplace-platform/
├── server/                 # Backend API
│   ├── config/            # Configuration files
│   ├── middleware/        # Express middleware
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   └── index.js           # Server entry point
├── client/                # Frontend (Next.js)
│   ├── app/              # Next.js 14 app directory
│   ├── components/       # React components
│   ├── lib/              # Utilities
│   └── public/           # Static files
├── uploads/              # User uploads (auto-created)
├── .env                  # Backend environment
├── package.json          # Backend dependencies
└── README.md            # Main documentation
```

---

## Getting Help

### Documentation
- [README.md](./README.md) - Complete documentation
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide
- [BUSINESS_MODEL.md](./BUSINESS_MODEL.md) - Business strategy

### Common Questions

**Q: How do I add more categories?**
A: Use MongoDB or create admin interface endpoint

**Q: Can I customize commission rates?**
A: Yes, in admin dashboard or MongoDB directly

**Q: How do I add Arabic translation?**
A: Edit the Next.js i18n config and add AR translations

**Q: Where are product images stored?**
A: In `/uploads` directory (configure cloud storage for production)

**Q: How do I backup the database?**
A: `mongodump --uri="mongodb://localhost:27017/saudi_marketplace"`

---

## Next Steps

1. ✅ Platform is running
2. ✅ Admin account created
3. ✅ Test vendor registered
4. → **Customize branding** (colors, logo)
5. → **Add initial products**
6. → **Configure payments**
7. → **Test full flow**
8. → **Deploy to production**

**Ready to deploy?** See [DEPLOYMENT.md](./DEPLOYMENT.md)

**Ready to market?** See [BUSINESS_MODEL.md](./BUSINESS_MODEL.md)

---

## Success! 🎉

You now have a fully functional multi-vendor marketplace!

**Have questions?** Open an issue or contact support.

**Ready to scale?** Check out our growth strategies in the business model doc.

---

**Happy Building! 💪🚀**
