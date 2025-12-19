# Rent Local Gear - Backend API

Complete Node.js/Express backend for India's Premier Equipment Rental Platform with MongoDB Atlas, Cloudinary image uploads, and Razorpay payment integration.

## 🚀 Features

### Core Features
- **User Authentication**: JWT-based auth with role management (user/owner/admin)
- **Item Management**: Full CRUD with multi-image upload via Cloudinary  
- **Booking System**: Complete rental booking flow with date validation
- **Payment Processing**: Razorpay integration with UPI, cards, netbanking
- **Review System**: Two-way reviews for items, owners, and renters
- **Admin Dashboard**: Complete platform management tools

### Indian Market Focus
- **Currency**: All pricing in Indian Rupees (₹) with proper formatting
- **Locations**: Major Indian cities validation and autocomplete
- **Payments**: UPI (GPay, PhonePe, Paytm), cards, netbanking support
- **Phone Numbers**: Indian mobile number validation
- **Business Hours**: IST timezone support
- **Insurance**: Integration ready for HDFC ERGO, Bajaj Allianz

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account
- Cloudinary account  
- Razorpay account

## ⚡ Quick Start

### 1. Installation

```bash
git clone <repository-url>
cd rent-local-gear-backend
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` and fill in your credentials:

```env
# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/rentlocalgear

# JWT Configuration  
JWT_SECRET=your-super-secret-jwt-key-here-minimum-32-characters
JWT_EXPIRES_IN=7d

# Cloudinary (Image Upload)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Razorpay (Payments)
RAZORPAY_KEY_ID=rzp_test_your-key-id
RAZORPAY_KEY_SECRET=your-key-secret

# Server
PORT=5000
NODE_ENV=development
```

### 3. Start Development Server

```bash
# Development with auto-restart
npm run dev

# Production
npm start
```

The API will be available at:
- Local: `http://localhost:5000`
- Network: `http://[your-ip]:5000`

## 📁 Project Structure

```
rent-local-gear-backend/
├── server.js              # Main application entry point
├── package.json           # Dependencies and scripts
├── .env.example           # Environment variables template
├── .gitignore            # Git ignore rules
├── models/               # Database models
│   ├── User.js           # User schema with Indian validations
│   ├── Item.js           # Item schema with ₹ pricing
│   ├── Booking.js        # Booking system schema
│   └── Review.js         # Review and rating schema
├── routes/               # API route definitions
│   ├── auth.js           # Authentication routes
│   ├── items.js          # Item management routes
│   ├── bookings.js       # Booking system routes
│   └── payments.js       # Payment processing routes
├── controllers/          # Business logic controllers
│   ├── authController.js     # User authentication logic
│   ├── itemController.js     # Item CRUD operations
│   ├── bookingController.js  # Booking management
│   └── paymentController.js  # Razorpay integration
├── middleware/           # Custom middleware
│   └── auth.js           # JWT authentication middleware
├── config/              # Configuration files
│   ├── database.js       # MongoDB connection setup
│   └── cloudinary.js     # Image upload configuration
└── utils/               # Utility functions
    └── helpers.js        # Indian market helpers & formatting
```

## 🔗 API Endpoints

### Authentication (`/api/auth`)
```http
POST   /register         # Register new user
POST   /login            # User login
GET    /profile          # Get user profile (protected)
PUT    /profile          # Update profile (protected)
PUT    /change-password  # Change password (protected)
POST   /logout           # Logout (protected)
```

### Items (`/api/items`)
```http
GET    /                 # Get items with filters (?location=Mumbai&category=Tools)
POST   /                 # Create item with images (protected, owner)
GET    /:id              # Get item details
PUT    /:id              # Update item (protected, owner)
DELETE /:id              # Delete item (protected, owner)
GET    /categories       # Get categories with counts
GET    /featured         # Get featured items
GET    /search           # Search items (?q=excavator&location=Delhi)
```

### Bookings (`/api/bookings`)
```http
POST   /                 # Create booking (protected)
GET    /                 # Get user bookings (protected)
GET    /owner            # Get owner bookings (protected)  
GET    /:id              # Get booking details (protected)
PUT    /:id/status       # Update booking status (protected)
POST   /:id/cancel       # Cancel booking (protected)
POST   /:id/review       # Add review after completion (protected)
```

### Payments (`/api/payments`)
```http
POST   /create-order     # Create Razorpay order (protected)
POST   /verify           # Verify payment (protected)
POST   /refund           # Initiate refund (protected)
GET    /history          # Payment history (protected)
GET    /methods          # Available payment methods
POST   /insurance-quote  # Get insurance quote (protected)
```

## 🏗️ Database Schemas

### User Schema
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String (Indian format),
  location: String (Indian cities),
  role: ['user', 'owner', 'admin'],
  profileImage: String (Cloudinary URL),
  verified: Boolean,
  kycStatus: ['pending', 'verified', 'rejected'],
  rating: Number,
  totalEarnings: Number (₹),
  isActive: Boolean
}
```

### Item Schema  
```javascript
{
  title: String,
  description: String,
  category: String,
  price: Number (₹ per day),
  location: String (Indian cities),
  owner: ObjectId (User),
  images: [String] (Cloudinary URLs),
  deposit: Number (₹),
  minDays: Number,
  maxDays: Number,
  rating: Number,
  totalBookings: Number,
  isActive: Boolean
}
```

### Booking Schema
```javascript
{
  item: ObjectId (Item),
  renter: ObjectId (User),
  owner: ObjectId (User),
  startDate: Date,
  endDate: Date,
  totalAmount: Number (₹),
  deposit: Number (₹),
  razorpayOrderId: String,
  paymentStatus: ['pending', 'paid', 'failed', 'refunded'],
  status: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
  paymentMethod: ['UPI', 'Card', 'NetBanking', 'Wallet'],
  insuranceOpted: Boolean
}
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

```javascript
// Protected route headers
{
  "Authorization": "Bearer <your-jwt-token>"
}
```

### User Roles
- **user**: Can book items and leave reviews
- **owner**: Can list items and manage bookings  
- **admin**: Full platform access and management

## 📤 Image Upload

Images are uploaded to Cloudinary with automatic optimization:

```javascript
// Multipart form data
const formData = new FormData();
formData.append('title', 'Item Title');
formData.append('price', '1000');
formData.append('images', file1);
formData.append('images', file2);
```

### Image Transformations
- Automatic format conversion (WebP, AVIF)
- Responsive sizing (800x600 max)
- Quality optimization
- Thumbnail generation

## 💳 Payment Integration

### Razorpay Order Creation
```javascript
POST /api/payments/create-order
{
  "amount": 5000,        // ₹5000
  "currency": "INR",
  "bookingId": "booking_id"
}
```

### Payment Verification  
```javascript
POST /api/payments/verify
{
  "razorpay_order_id": "order_id",
  "razorpay_payment_id": "payment_id", 
  "razorpay_signature": "signature",
  "bookingId": "booking_id"
}
```

### UPI Payment Flow
1. Create Razorpay order
2. Open UPI app (GPay, PhonePe, Paytm)
3. Complete payment
4. Verify payment signature
5. Update booking status

## 🔍 Search & Filtering

### Advanced Item Search
```http
GET /api/items?location=Mumbai&category=Construction Equipment&minPrice=1000&maxPrice=5000&page=1&limit=12
```

### Location-based Search
```http
GET /api/items/search?q=excavator&location=Delhi&page=1
```

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ },
  "pagination": { /* if applicable */ }
}
```

### Error Response
```json
{
  "error": "Error message",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🧪 Testing

```bash
# Run tests
npm test

# Test specific endpoints
npm run test:auth
npm run test:items
npm run test:payments
```

## 🐛 Error Handling

The API includes comprehensive error handling:

- **400 Bad Request**: Invalid input data
- **401 Unauthorized**: Invalid/expired token  
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server errors

## 📈 Performance

### Optimizations
- Database indexing for fast queries
- Image optimization via Cloudinary
- Response compression
- Request rate limiting
- Efficient pagination

### Monitoring
- Request/response logging
- Error tracking
- Database query monitoring
- Payment transaction logs

## 🔒 Security

### Implemented Security Measures
- JWT token authentication
- Password hashing (bcrypt)
- Input validation and sanitization
- CORS configuration
- Rate limiting
- SQL injection prevention
- XSS protection headers

## 🌐 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://prod-user:password@prod-cluster.mongodb.net/rentlocalgear
JWT_SECRET=production-super-secret-key-64-characters-minimum
RAZORPAY_KEY_ID=rzp_live_your-live-key-id
RAZORPAY_KEY_SECRET=your-live-key-secret
```

### Deployment Platforms
- **Railway**: Simple Git-based deployment
- **Heroku**: Easy container deployment  
- **AWS**: Full control with EC2/ECS
- **DigitalOcean**: Droplets or App Platform

## 📚 API Documentation

Full API documentation available at:
- Development: `http://localhost:5000/api/docs`
- Production: `https://your-domain.com/api/docs`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📞 Support

- **Email**: backend-support@rentlocalgear.com
- **Slack**: #backend-help
- **Documentation**: https://docs.rentlocalgear.com

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for the Indian rental market** 🇮🇳

*Empowering the sharing economy across India with reliable, secure, and scalable technology.*
