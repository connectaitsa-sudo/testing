# 🚀 Deployment Guide - Saudi Marketplace Platform

Complete guide for deploying your multi-vendor marketplace to production.

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Backend Deployment](#backend-deployment)
3. [Frontend Deployment](#frontend-deployment)
4. [Database Setup](#database-setup)
5. [Domain & SSL](#domain--ssl)
6. [Payment Gateways](#payment-gateways)
7. [Email & SMS Services](#email--sms-services)
8. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Pre-Deployment Checklist

### Required Services & Accounts
- [ ] MongoDB Atlas account (Database)
- [ ] Vercel account (Frontend hosting)
- [ ] Heroku/DigitalOcean/AWS account (Backend hosting)
- [ ] Domain name (e.g., saudimarketplace.com)
- [ ] Cloudflare account (CDN & SSL)
- [ ] Stripe account (Payment processing)
- [ ] HyperPay account (Saudi payment methods)
- [ ] SMTP service (Email - SendGrid/Mailgun)
- [ ] SMS gateway (Saudi - Unifonic/Twilio)
- [ ] Sentry account (Error tracking)

### Environment Preparation
- [ ] Change all default passwords
- [ ] Generate secure JWT secret
- [ ] Configure payment gateway credentials
- [ ] Set up email templates
- [ ] Prepare marketing materials
- [ ] Legal documents (Terms, Privacy Policy)

---

## Backend Deployment

### Option 1: Heroku (Easiest)

**Step 1: Install Heroku CLI**
```bash
# macOS
brew tap heroku/brew && brew install heroku

# Ubuntu/Debian
curl https://cli-assets.heroku.com/install.sh | sh
```

**Step 2: Login and Create App**
```bash
heroku login
heroku create saudi-marketplace-api
```

**Step 3: Add MongoDB Add-on**
```bash
heroku addons:create mongolab:sandbox
# For production, use a paid plan:
# heroku addons:create mongolab:shared-cluster-1
```

**Step 4: Set Environment Variables**
```bash
# Set all required environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=$(openssl rand -base64 32)
heroku config:set JWT_EXPIRE=30d
heroku config:set STRIPE_SECRET_KEY=sk_live_your_key
heroku config:set STRIPE_PUBLISHABLE_KEY=pk_live_your_key
heroku config:set HYPERPAY_ENTITY_ID=your_entity_id
heroku config:set HYPERPAY_ACCESS_TOKEN=your_token
heroku config:set HYPERPAY_TEST_MODE=false
heroku config:set SMTP_HOST=smtp.sendgrid.net
heroku config:set SMTP_PORT=587
heroku config:set SMTP_USER=apikey
heroku config:set SMTP_PASS=your_sendgrid_api_key
heroku config:set CLIENT_URL=https://saudimarketplace.com
heroku config:set DEFAULT_COMMISSION_RATE=15
heroku config:set VAT_RATE=15
```

**Step 5: Deploy**
```bash
git push heroku main
```

**Step 6: Scale Dynos (if needed)**
```bash
# Basic (Free)
heroku ps:scale web=1

# Standard (Paid, recommended)
heroku ps:type standard-1x
heroku ps:scale web=2
```

**Step 7: View Logs**
```bash
heroku logs --tail
```

### Option 2: DigitalOcean (More Control)

**Step 1: Create Droplet**
- Size: 2GB RAM minimum ($12/month)
- OS: Ubuntu 22.04 LTS
- Enable monitoring and backups

**Step 2: SSH into Server**
```bash
ssh root@your_server_ip
```

**Step 3: Install Node.js & PM2**
```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install PM2
npm install -g pm2

# Install MongoDB (optional, or use Atlas)
# See: https://docs.mongodb.com/manual/tutorial/install-mongodb-on-ubuntu/
```

**Step 4: Clone Repository**
```bash
cd /var/www
git clone <your-repo-url> saudi-marketplace
cd saudi-marketplace
npm install
```

**Step 5: Configure Environment**
```bash
# Create .env file
nano .env
# Paste your production environment variables
# Save and exit (Ctrl+X, Y, Enter)
```

**Step 6: Start with PM2**
```bash
pm2 start server/index.js --name saudi-marketplace
pm2 save
pm2 startup
# Run the command shown by PM2
```

**Step 7: Set up Nginx Reverse Proxy**
```bash
apt install nginx -y

# Create Nginx config
nano /etc/nginx/sites-available/saudi-marketplace
```

Paste this configuration:
```nginx
server {
    listen 80;
    server_name api.saudimarketplace.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Enable the site:
```bash
ln -s /etc/nginx/sites-available/saudi-marketplace /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

**Step 8: Set up SSL with Let's Encrypt**
```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d api.saudimarketplace.com
# Follow prompts
```

**Step 9: Set up Firewall**
```bash
ufw allow 22
ufw allow 80
ufw allow 443
ufw enable
```

---

## Frontend Deployment

### Vercel (Recommended)

**Step 1: Install Vercel CLI**
```bash
npm install -g vercel
```

**Step 2: Login**
```bash
vercel login
```

**Step 3: Deploy from Client Directory**
```bash
cd client
vercel
```

**Step 4: Configure Environment Variables**

In Vercel Dashboard:
- Go to Project Settings → Environment Variables
- Add:
  - `NEXT_PUBLIC_API_URL`: https://api.saudimarketplace.com/api
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: pk_live_your_key
  - `NEXT_PUBLIC_SITE_NAME`: Saudi Marketplace
  - `NEXT_PUBLIC_SITE_URL`: https://saudimarketplace.com

**Step 5: Configure Custom Domain**
- Go to Project Settings → Domains
- Add your domain: saudimarketplace.com
- Follow DNS configuration instructions

**Step 6: Deploy Production**
```bash
vercel --prod
```

### Alternative: Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
cd client
netlify deploy --prod
```

---

## Database Setup

### MongoDB Atlas (Recommended)

**Step 1: Create Cluster**
1. Go to https://cloud.mongodb.com
2. Create a new project: "Saudi Marketplace"
3. Build a cluster (M10 or higher for production)
4. Choose region: Bahrain (closest to Saudi Arabia)

**Step 2: Configure Security**
1. Database Access → Add Database User
   - Username: saudimarketplace
   - Password: Generate secure password
   - Role: Read and write to any database

2. Network Access → Add IP Address
   - For Heroku: Add 0.0.0.0/0 (all IPs)
   - For DigitalOcean: Add your server IP

**Step 3: Get Connection String**
```
mongodb+srv://saudimarketplace:<password>@cluster0.xxxxx.mongodb.net/saudi_marketplace?retryWrites=true&w=majority
```

**Step 4: Configure Backups**
- Enable automatic daily backups
- Set retention policy (7-30 days)
- Configure backup alerts

**Step 5: Performance**
- Enable performance advisor
- Create indexes:
```javascript
// In MongoDB Atlas UI or MongoDB Compass
db.products.createIndex({ "name.ar": "text", "name.en": "text" })
db.products.createIndex({ category: 1, status: 1 })
db.orders.createIndex({ customer: 1, createdAt: -1 })
db.orders.createIndex({ "items.vendor": 1, createdAt: -1 })
db.vendors.createIndex({ verificationStatus: 1 })
```

---

## Domain & SSL

### Cloudflare Setup (Free SSL + CDN)

**Step 1: Add Domain to Cloudflare**
1. Sign up at https://cloudflare.com
2. Add site: saudimarketplace.com
3. Follow nameserver instructions

**Step 2: DNS Configuration**

Add these DNS records:

| Type  | Name | Content | Proxy |
|-------|------|---------|-------|
| A     | @    | Your backend server IP | ✅ |
| CNAME | www  | saudimarketplace.com | ✅ |
| CNAME | api  | Your backend domain | ✅ |

**Step 3: SSL/TLS Settings**
- SSL/TLS → Overview → Full (strict)
- Edge Certificates → Always Use HTTPS: On
- Edge Certificates → Automatic HTTPS Rewrites: On
- Edge Certificates → Minimum TLS Version: 1.2

**Step 4: Performance**
- Speed → Optimization
  - Auto Minify: JS, CSS, HTML
  - Brotli: On
  - Rocket Loader: On
- Caching → Configuration
  - Caching Level: Standard
  - Browser Cache TTL: 4 hours

**Step 5: Security**
- Firewall → Security Level: Medium
- Scrape Shield → Email Address Obfuscation: On
- Scrape Shield → Hotlink Protection: On

---

## Payment Gateways

### Stripe Setup

**Step 1: Account Verification**
1. Complete Stripe account verification
2. Provide business documents
3. Add bank account for payouts

**Step 2: Get Live API Keys**
- Dashboard → Developers → API keys
- Copy:
  - Publishable key: `pk_live_...`
  - Secret key: `sk_live_...`

**Step 3: Configure Webhooks**
1. Dashboard → Developers → Webhooks
2. Add endpoint: https://api.saudimarketplace.com/api/payments/webhook
3. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
4. Copy webhook secret: `whsec_...`

**Step 4: Update Environment**
```bash
STRIPE_SECRET_KEY=sk_live_your_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

### HyperPay Setup (Saudi Payments)

**Step 1: Merchant Application**
1. Contact HyperPay sales
2. Submit business documents:
   - Commercial Registration
   - VAT certificate
   - Bank account details
   - ID copies

**Step 2: Integration**
1. Receive credentials after approval:
   - Entity ID
   - Access Token
   - Webhook URL configuration

**Step 3: Configure**
```bash
HYPERPAY_ENTITY_ID=8ac7a4c88...
HYPERPAY_ACCESS_TOKEN=OGFjN2E0Y...
HYPERPAY_TEST_MODE=false
```

**Step 4: Test Payments**
- Mada test cards provided by HyperPay
- Test in staging environment first
- Verify webhook delivery

---

## Email & SMS Services

### Email (SendGrid)

**Step 1: Create Account**
- Sign up at https://sendgrid.com
- Verify your domain

**Step 2: Create API Key**
- Settings → API Keys → Create API Key
- Name: Saudi Marketplace Production
- Permissions: Full Access

**Step 3: Domain Authentication**
- Settings → Sender Authentication → Authenticate Your Domain
- Add DNS records provided

**Step 4: Configure**
```bash
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=SG.your_api_key
```

### SMS (Unifonic - Saudi Arabia)

**Step 1: Create Account**
- Sign up at https://www.unifonic.com
- Choose Saudi Arabia region

**Step 2: Get Credentials**
- Dashboard → API Keys
- Copy App SID

**Step 3: Configure**
```bash
SMS_API_KEY=your_unifonic_app_sid
SMS_SENDER_NAME=SaudiMarket (must be approved)
```

**Step 4: Create Templates**
```javascript
// Order confirmation
"Your order #{{orderNumber}} has been confirmed. Total: {{total}} SAR. Track: {{trackingUrl}}"

// Vendor notification
"New order received! Order #{{orderNumber}} - {{customerName}}. Check your dashboard."

// OTP verification
"Your verification code is: {{code}}. Valid for 10 minutes."
```

---

## Monitoring & Maintenance

### Error Tracking (Sentry)

**Step 1: Create Project**
1. Sign up at https://sentry.io
2. Create Node.js project

**Step 2: Install SDK**
```bash
npm install @sentry/node
```

**Step 3: Configure**
```javascript
// In server/index.js
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});
```

### Uptime Monitoring

**UptimeRobot (Free)**
1. Sign up at https://uptimerobot.com
2. Add monitors:
   - https://saudimarketplace.com (every 5 min)
   - https://api.saudimarketplace.com/api/health (every 5 min)
3. Configure alerts (email, SMS)

### Performance Monitoring

**Google Analytics**
```html
<!-- In client/app/layout.tsx -->
<Script
  src={`https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX`}
  strategy="afterInteractive"
/>
```

**New Relic (Advanced)**
- Application performance monitoring
- Database query analysis
- Real-time error tracking

### Backup Strategy

**Database Backups**
```bash
# Daily automated backups
# MongoDB Atlas: Automated with 7-day retention

# Manual backup
mongodump --uri="mongodb+srv://..." --out=/backups/$(date +%Y%m%d)

# Restore
mongorestore --uri="mongodb+srv://..." /backups/20260101
```

**File Backups**
```bash
# Weekly server backups
tar -czf backup-$(date +%Y%m%d).tar.gz /var/www/saudi-marketplace
# Upload to S3 or cloud storage
```

### Security Updates

**Weekly Tasks**
- [ ] Check npm security advisories
- [ ] Update dependencies: `npm audit fix`
- [ ] Review server logs
- [ ] Check SSL certificate expiry

**Monthly Tasks**
- [ ] Database performance review
- [ ] Storage cleanup
- [ ] Review user access
- [ ] Security audit

---

## Post-Deployment Checklist

### Technical
- [ ] Backend API responding (health check)
- [ ] Frontend loading correctly
- [ ] Database connected
- [ ] SSL certificates active
- [ ] Payment gateways working
- [ ] Email sending functional
- [ ] SMS sending functional
- [ ] File uploads working
- [ ] Real-time features (Socket.IO) working
- [ ] Error tracking configured
- [ ] Monitoring alerts set up

### Business
- [ ] Admin account created
- [ ] Initial categories added
- [ ] Test vendor account approved
- [ ] Sample products live
- [ ] Terms of Service published
- [ ] Privacy Policy published
- [ ] Contact information correct
- [ ] Social media links active
- [ ] Customer support ready

### Testing
- [ ] User registration works
- [ ] Vendor registration flow complete
- [ ] Product creation successful
- [ ] Order placement works
- [ ] Payment processing functional
- [ ] Email notifications sent
- [ ] SMS notifications sent
- [ ] Admin dashboard accessible
- [ ] Vendor dashboard accessible
- [ ] Mobile responsive design verified

---

## Going Live

### Soft Launch
1. Invite 10-20 vendors (beta program)
2. Offer incentives (free premium for 3 months)
3. Monitor closely for issues
4. Gather feedback
5. Fix critical bugs

### Marketing Launch
1. Press release
2. Social media campaign
3. Influencer partnerships
4. Google Ads campaign
5. Email marketing to waiting list
6. Partnerships with business chambers

---

## Support & Scaling

### When to Scale

**Backend (Heroku)**
- Response time > 500ms: Upgrade dyno type
- CPU > 80%: Add more dynos
- Memory > 80%: Upgrade to larger dynos

**Database (MongoDB Atlas)**
- Disk space > 80%: Upgrade cluster
- Connections > 80% of limit: Add read replicas
- Query time > 100ms: Optimize indexes

**CDN**
- Enable Cloudflare Pro for better performance
- Configure Workers for edge computing

### Cost Estimates

**Monthly Costs (Starting)**
- Domain: $12/year = $1/month
- MongoDB Atlas M10: $57/month
- Heroku Standard-1X (2 dynos): $50/month
- SendGrid Essentials: $20/month
- Unifonic SMS: ~$50/month
- **Total: ~$178/month**

**Monthly Costs (Scaled - 10,000 orders/month)**
- MongoDB Atlas M30: $500/month
- Heroku Performance-M (4 dynos): $1,000/month
- SendGrid Pro: $90/month
- Unifonic SMS: ~$300/month
- CDN Pro: $20/month
- **Total: ~$1,910/month**

**Still profitable with 265K SAR monthly revenue!**

---

## Emergency Procedures

### Site Down
1. Check Heroku/server status
2. Review error logs
3. Check database connection
4. Verify DNS settings
5. Contact hosting support

### Payment Issues
1. Check payment gateway status pages
2. Review webhook logs
3. Test with small amount
4. Contact gateway support
5. Enable backup payment method

### Database Issues
1. Check MongoDB Atlas status
2. Review connection strings
3. Verify IP whitelist
4. Check disk space
5. Contact MongoDB support

---

## Success! 🎉

Your Saudi Marketplace is now live and ready to generate revenue!

**Next Steps:**
1. Start onboarding vendors
2. Launch marketing campaigns
3. Monitor performance daily
4. Gather user feedback
5. Plan feature updates
6. Scale infrastructure as needed

**Support:** support@saudimarketplace.com

---

**May your marketplace generate millions! 🚀💰**
