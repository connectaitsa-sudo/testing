# 📚 API Documentation

Complete API reference for the Saudi Marketplace Platform.

**Base URL**: `http://localhost:5000/api`  
**Production**: `https://api.saudimarketplace.com/api`

---

## Table of Contents
1. [Authentication](#authentication)
2. [User Management](#user-management)
3. [Vendor Management](#vendor-management)
4. [Products](#products)
5. [Orders](#orders)
6. [Payments](#payments)
7. [Categories](#categories)
8. [Reviews](#reviews)
9. [Admin](#admin)

---

## Authentication

### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "name": "Ahmed Mohammed",
  "email": "ahmed@example.com",
  "phone": "+966501234567",
  "password": "SecurePass123"
}
```

**Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "name": "Ahmed Mohammed",
    "email": "ahmed@example.com",
    "phone": "+966501234567",
    "role": "customer"
  }
}
```

### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "ahmed@example.com",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "name": "Ahmed Mohammed",
    "email": "ahmed@example.com",
    "phone": "+966501234567",
    "role": "customer",
    "avatar": "/uploads/avatars/default.png"
  }
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "name": "Ahmed Mohammed",
    "email": "ahmed@example.com",
    "phone": "+966501234567",
    "role": "customer",
    "avatar": "/uploads/avatars/default.png",
    "addresses": [],
    "wallet": {
      "balance": 0,
      "currency": "SAR"
    }
  }
}
```

---

## User Management

### Get User Profile
```http
GET /users/profile
Authorization: Bearer {token}
```

### Update User Profile
```http
PUT /users/profile
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "Ahmed Mohammed Updated",
  "phone": "+966509876543",
  "preferredLanguage": "ar",
  "addresses": [
    {
      "title": "Home",
      "fullName": "Ahmed Mohammed",
      "phone": "+966501234567",
      "street": "King Fahd Road",
      "city": "Riyadh",
      "region": "Riyadh",
      "zipCode": "12345",
      "isDefault": true
    }
  ]
}
```

---

## Vendor Management

### Register as Vendor
```http
POST /vendors/register
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "businessName": "Ahmed Electronics Store",
  "businessNameArabic": "متجر أحمد للإلكترونيات",
  "commercialRegistration": {
    "number": "1234567890",
    "expiryDate": "2025-12-31"
  },
  "vatNumber": "123456789012345",
  "description": {
    "en": "Best electronics in Saudi Arabia",
    "ar": "أفضل متجر إلكترونيات في السعودية"
  },
  "category": "Electronics",
  "businessAddress": {
    "street": "King Fahd Road",
    "city": "Riyadh",
    "region": "Riyadh",
    "zipCode": "12345"
  },
  "contactInfo": {
    "email": "contact@ahmedstore.com",
    "phone": "+966501234567",
    "whatsapp": "+966501234567"
  },
  "bankDetails": {
    "bankName": "Al Rajhi Bank",
    "accountName": "Ahmed Electronics",
    "iban": "SA1234567890123456789012"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "businessName": "Ahmed Electronics Store",
    "verificationStatus": "pending",
    "isVerified": false
  },
  "message": "Vendor registration submitted. Awaiting admin approval."
}
```

### Get Vendor Profile
```http
GET /vendors/me
Authorization: Bearer {token}
```

### Get Vendor Dashboard
```http
GET /vendors/dashboard
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "vendor": {
      "name": "Ahmed Electronics Store",
      "isVerified": true,
      "rating": 4.8,
      "subscriptionPlan": "premium"
    },
    "stats": {
      "totalProducts": 150,
      "totalSales": 5000,
      "totalRevenue": 1250000,
      "totalOrders": 3200,
      "averageRating": 4.8,
      "totalReviews": 450
    },
    "earnings": {
      "pending": 25000,
      "available": 50000,
      "withdrawn": 180000,
      "total": 255000
    },
    "monthlyStats": {
      "revenue": 85000,
      "orders": 250
    },
    "recentOrders": [],
    "topProducts": []
  }
}
```

### Update Vendor Profile
```http
PUT /vendors/me
Authorization: Bearer {token}
```

### Get Vendor Public Profile
```http
GET /vendors/{vendorId}
```

---

## Products

### Get All Products
```http
GET /products
```

**Query Parameters:**
- `search` - Search term
- `category` - Category ID
- `vendor` - Vendor ID
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `sort` - Sort by (createdAt, price, rating)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)
- `featured` - true/false

**Example:**
```http
GET /products?category=electronics&minPrice=100&maxPrice=1000&sort=-price&page=1&limit=20
```

**Response (200):**
```json
{
  "success": true,
  "count": 20,
  "total": 150,
  "page": 1,
  "pages": 8,
  "data": [
    {
      "id": "60f7b3b3b3b3b3b3b3b3b3b3",
      "name": {
        "en": "Samsung Galaxy S23",
        "ar": "سامسونج جالاكسي S23"
      },
      "slug": "samsung-galaxy-s23",
      "price": {
        "regular": 3999,
        "sale": 3499,
        "currency": "SAR"
      },
      "images": [
        {
          "url": "/uploads/products/image1.jpg",
          "isPrimary": true
        }
      ],
      "rating": {
        "average": 4.5,
        "count": 120
      },
      "vendor": {
        "id": "...",
        "businessName": "Ahmed Electronics",
        "logo": "..."
      }
    }
  ]
}
```

### Get Single Product
```http
GET /products/{productId}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "name": {
      "en": "Samsung Galaxy S23",
      "ar": "سامسونج جالاكسي S23"
    },
    "description": {
      "en": "Latest Samsung flagship...",
      "ar": "أحدث هاتف من سامسونج..."
    },
    "price": {
      "regular": 3999,
      "sale": 3499
    },
    "stock": {
      "quantity": 50,
      "trackInventory": true
    },
    "specifications": [
      {
        "key": "RAM",
        "value": "8GB",
        "keyAr": "الذاكرة العشوائية",
        "valueAr": "8 جيجابايت"
      }
    ],
    "vendor": {
      "id": "...",
      "businessName": "Ahmed Electronics",
      "stats": {
        "averageRating": 4.8
      }
    },
    "reviews": []
  }
}
```

### Create Product (Vendor Only)
```http
POST /products
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": {
    "en": "iPhone 15 Pro",
    "ar": "آيفون 15 برو"
  },
  "description": {
    "en": "Latest iPhone with...",
    "ar": "أحدث آيفون مع..."
  },
  "category": "60f7b3b3b3b3b3b3b3b3b3b3",
  "price": {
    "regular": 5999,
    "sale": 5499
  },
  "cost": 4500,
  "sku": "IPH15PRO-256-BLK",
  "stock": {
    "quantity": 25,
    "lowStockThreshold": 5
  },
  "images": [
    {
      "url": "/uploads/products/iphone15.jpg",
      "isPrimary": true
    }
  ],
  "specifications": [
    {
      "key": "Storage",
      "value": "256GB",
      "keyAr": "السعة التخزينية",
      "valueAr": "256 جيجابايت"
    }
  ],
  "shipping": {
    "weight": 0.2,
    "freeShipping": false,
    "shippingCost": 25
  }
}
```

### Update Product
```http
PUT /products/{productId}
Authorization: Bearer {token}
```

### Delete Product
```http
DELETE /products/{productId}
Authorization: Bearer {token}
```

---

## Orders

### Create Order
```http
POST /orders
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "items": [
    {
      "product": "60f7b3b3b3b3b3b3b3b3b3b3",
      "quantity": 2,
      "variant": "256GB Blue"
    }
  ],
  "shippingAddress": {
    "fullName": "Ahmed Mohammed",
    "phone": "+966501234567",
    "street": "King Fahd Road",
    "city": "Riyadh",
    "region": "Riyadh",
    "zipCode": "12345"
  },
  "paymentMethod": "mada"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "orderNumber": "ORD-1704153600000-000001",
    "items": [],
    "pricing": {
      "subtotal": 6998,
      "shipping": 25,
      "tax": 1049.70,
      "total": 8072.70
    },
    "payment": {
      "method": "mada",
      "status": "pending"
    },
    "status": "pending"
  }
}
```

### Get All Orders
```http
GET /orders
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": "...",
      "orderNumber": "ORD-...",
      "status": "delivered",
      "pricing": {
        "total": 8072.70
      },
      "createdAt": "2026-01-01T12:00:00.000Z"
    }
  ]
}
```

### Get Single Order
```http
GET /orders/{orderId}
Authorization: Bearer {token}
```

### Update Order Status
```http
PUT /orders/{orderId}/status
Authorization: Bearer {token} (Vendor/Admin)
```

**Request Body:**
```json
{
  "status": "shipped",
  "itemId": "60f7b3b3b3b3b3b3b3b3b3b3"
}
```

---

## Payments

### Create Payment Intent (Stripe)
```http
POST /payments/create-intent
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "orderId": "60f7b3b3b3b3b3b3b3b3b3b3"
}
```

**Response (200):**
```json
{
  "success": true,
  "clientSecret": "pi_xxx_secret_xxx"
}
```

### Request Vendor Payout
```http
POST /payments/vendor-payout
Authorization: Bearer {token} (Vendor)
```

**Request Body:**
```json
{
  "amount": 50000
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Payout request submitted successfully. Will be processed within 3-5 business days.",
  "data": {
    "id": "...",
    "type": "withdrawal",
    "amount": 50000,
    "status": "pending"
  }
}
```

---

## Categories

### Get All Categories
```http
GET /categories
```

**Response (200):**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": "60f7b3b3b3b3b3b3b3b3b3b3",
      "name": {
        "en": "Electronics",
        "ar": "الإلكترونيات"
      },
      "slug": "electronics",
      "icon": "📱",
      "isFeatured": true,
      "productCount": 1250
    }
  ]
}
```

### Create Category (Admin Only)
```http
POST /categories
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": {
    "en": "Sports & Outdoors",
    "ar": "الرياضة والهواء الطلق"
  },
  "description": {
    "en": "Sports equipment and outdoor gear",
    "ar": "معدات رياضية وأدوات خارجية"
  },
  "icon": "⚽",
  "isFeatured": true,
  "order": 5
}
```

---

## Reviews

### Create Review
```http
POST /reviews
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "product": "60f7b3b3b3b3b3b3b3b3b3b3",
  "vendor": "60f7b3b3b3b3b3b3b3b3b3b3",
  "orderId": "60f7b3b3b3b3b3b3b3b3b3b3",
  "rating": 5,
  "comment": "Excellent product! Fast delivery.",
  "images": [
    "/uploads/reviews/photo1.jpg"
  ]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "rating": 5,
    "comment": "Excellent product! Fast delivery.",
    "isVerifiedPurchase": true,
    "status": "pending"
  }
}
```

---

## Admin

All admin endpoints require `role: "admin"` and Bearer token.

### Get Admin Dashboard
```http
GET /admin/dashboard
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalVendors": 1250,
      "totalProducts": 45000,
      "totalOrders": 125000,
      "totalCustomers": 50000,
      "totalRevenue": 75000000,
      "platformRevenue": 11250000,
      "vendorRevenue": 63750000
    },
    "monthlyRevenue": [],
    "pendingVendors": [],
    "recentTransactions": [],
    "topVendors": [],
    "topProducts": []
  }
}
```

### Get All Vendors
```http
GET /admin/vendors?status=pending&page=1&limit=20
Authorization: Bearer {token}
```

### Verify Vendor
```http
PUT /admin/vendors/{vendorId}/verify
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "status": "approved"
}
```

or

```json
{
  "status": "rejected",
  "rejectionReason": "Invalid commercial registration document"
}
```

### Update Vendor Commission
```http
PUT /admin/vendors/{vendorId}/commission
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "commissionRate": 12
}
```

### Get All Transactions
```http
GET /admin/transactions?type=withdrawal&status=pending
Authorization: Bearer {token}
```

### Approve Payout
```http
POST /admin/transactions/{transactionId}/approve
Authorization: Bearer {token}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "User role 'customer' is not authorized to access this route"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal Server Error",
  "stack": "..." // Only in development
}
```

---

## Rate Limiting

- **General endpoints**: 100 requests per 15 minutes per IP
- **Auth endpoints**: 5 requests per 15 minutes per IP
- **Admin endpoints**: 200 requests per 15 minutes per IP

**Rate Limit Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1704153600
```

---

## Webhooks

### Stripe Webhook
```http
POST /payments/webhook
```

**Events Handled:**
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`

---

## Postman Collection

Import this into Postman for quick testing:

```json
{
  "info": {
    "name": "Saudi Marketplace API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Test User\",\n  \"email\": \"test@example.com\",\n  \"phone\": \"+966501234567\",\n  \"password\": \"Test@123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/auth/register",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "register"]
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"Test@123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/auth/login",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "login"]
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:5000/api"
    }
  ]
}
```

---

## SDK Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
let token = null;

// Login
async function login(email, password) {
  const response = await axios.post(`${API_URL}/auth/login`, {
    email,
    password
  });
  token = response.data.token;
  return response.data;
}

// Get products
async function getProducts(filters = {}) {
  const response = await axios.get(`${API_URL}/products`, {
    params: filters
  });
  return response.data;
}

// Create order
async function createOrder(orderData) {
  const response = await axios.post(`${API_URL}/orders`, orderData, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
}

// Usage
(async () => {
  await login('test@example.com', 'Test@123');
  const products = await getProducts({ category: 'electronics', limit: 10 });
  console.log(products);
})();
```

---

## Support

For API support:
- **Email**: api@saudimarketplace.com
- **Documentation**: https://docs.saudimarketplace.com
- **Status Page**: https://status.saudimarketplace.com

---

**Last Updated**: January 2026  
**API Version**: 1.0.0
