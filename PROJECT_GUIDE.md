# Reverse Auction for Services Platform - Complete Guide

## 🎯 Project Overview
A full-stack reverse auction platform where clients post service requests and providers competitively bid to win projects. Built with React.js, Spring Boot, MySQL, JWT authentication, and cloud deployment on AWS/Azure.

---

## 📋 Tech Stack

### Frontend
- **React.js** (v18+) with React Router
- **Axios** for API calls
- **Tailwind CSS** / Material-UI for styling
- **Context API** / Redux for state management
- **React Hook Form** for form validation

### Backend
- **Spring Boot** (v3.2+)
- **Spring Security** with JWT
- **Spring Data JPA** with Hibernate
- **MySQL** (v8.0+)
- **Stripe API** for payments
- **AWS S3** or **Azure Blob** for file storage

### Deployment
- **Backend**: AWS EC2 / Elastic Beanstalk / Azure App Service
- **Frontend**: AWS S3 + CloudFront / Netlify / Vercel
- **Database**: AWS RDS MySQL / Azure Database for MySQL

---

## 🚀 20-Day Development Timeline

### **Week 1: Backend Foundation (Days 1-7)**

#### Day 1-2: Project Setup & Database
```bash
# Create Spring Boot project
# Import provided pom.xml
# Set up MySQL database
mysql -u root -p
CREATE DATABASE reverse_auction_db;
USE reverse_auction_db;
SOURCE database_schema.sql;

# Configure application.properties with your credentials
```

**Deliverables:**
- ✅ Spring Boot project structure
- ✅ Database schema created
- ✅ Basic entity models (User, ServiceRequest, Bid)

#### Day 3-4: Authentication System
**Files to create:**
- `UserRepository.java`
- `AuthService.java`
- `CustomUserDetailsService.java`
- `RegisterRequest.java`, `AuthRequest.java`, `AuthResponse.java` (DTOs)

**API Endpoints:**
```
POST /api/auth/register - Register new user
POST /api/auth/login - Login and get JWT token
GET /api/auth/validate - Validate token
```

#### Day 5-6: Core Business Logic
**Files to create:**
- `ServiceRequestRepository.java`
- `ServiceRequestService.java`
- `ServiceRequestController.java`
- `CategoryRepository.java`
- `CategoryService.java`
- `S3Service.java` or `AzureBlobService.java`

**API Endpoints:**
```
POST /api/requests - Create service request
GET /api/requests - List all requests (with filters)
GET /api/requests/{id} - Get request details
PUT /api/requests/{id} - Update request
DELETE /api/requests/{id} - Delete request
POST /api/requests/{id}/attachments - Upload files
```

#### Day 7: Bidding System
**Files to create:**
- `BidRepository.java`
- `BidService.java`
- `BidController.java`
- `ServiceProviderRepository.java`

**API Endpoints:**
```
POST /api/bids - Submit a bid
GET /api/bids/request/{requestId} - Get all bids for a request
PUT /api/bids/{id}/accept - Accept a bid
PUT /api/bids/{id}/withdraw - Withdraw a bid
GET /api/bids/my-bids - Get provider's bids
```

---

### **Week 2: Advanced Features (Days 8-14)**

#### Day 8-9: Payment Integration
**Files to create:**
- `StripeService.java`
- `PaymentController.java`
- `TransactionRepository.java`
- `TransactionService.java`

**API Endpoints:**
```
POST /api/payments/create-payment-intent - Create Stripe payment
POST /api/payments/escrow - Hold payment in escrow
POST /api/payments/release - Release payment to provider
POST /api/payments/webhook - Stripe webhook handler
GET /api/payments/transactions - Get transaction history
```

**Stripe Setup:**
```java
// In StripeService.java
Stripe.apiKey = stripeApiKey;

// Create payment intent
PaymentIntent paymentIntent = PaymentIntent.create(
    PaymentIntentCreateParams.builder()
        .setAmount(amount * 100) // in cents
        .setCurrency("usd")
        .build()
);
```

#### Day 10-11: Messaging System
**Files to create:**
- `MessageRepository.java`
- `MessageService.java`
- `MessageController.java`
- `EmailService.java` (for notifications)

**API Endpoints:**
```
POST /api/messages - Send message
GET /api/messages/conversation/{requestId} - Get conversation
PUT /api/messages/{id}/read - Mark as read
GET /api/messages/unread-count - Count unread messages
```

#### Day 12-13: Reviews & Ratings
**Files to create:**
- `ReviewRepository.java`
- `ReviewService.java`
- `ReviewController.java`

**API Endpoints:**
```
POST /api/reviews - Submit review
GET /api/reviews/provider/{providerId} - Get provider reviews
GET /api/reviews/client/{clientId} - Get client reviews
PUT /api/reviews/{id} - Update review
```

#### Day 14: Testing & Documentation
```bash
# Create Postman collection
# Test all endpoints
# Add unit tests for services
mvn test

# Generate API documentation (Swagger)
# Access at: http://localhost:8080/swagger-ui.html
```

---

### **Week 3: Frontend Development (Days 15-20)**

#### Day 15-16: React Setup & Authentication
```bash
# Create React app
npx create-react-app reverse-auction-client
cd reverse-auction-client
npm install react-router-dom axios jwt-decode

# Or with Vite (faster)
npm create vite@latest reverse-auction-client -- --template react
cd reverse-auction-client
npm install
npm install react-router-dom axios jwt-decode
```

**Folder Structure:**
```
src/
├── components/
│   ├── auth/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── ProtectedRoute.jsx
│   ├── common/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   └── Navbar.jsx
├── contexts/
│   └── AuthContext.jsx
├── services/
│   ├── api.js
│   ├── authService.js
│   └── requestService.js
├── pages/
│   ├── Home.jsx
│   ├── Dashboard.jsx
│   └── NotFound.jsx
├── utils/
│   └── constants.js
└── App.jsx
```

**Key Files:**

`src/services/api.js`:
```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

`src/contexts/AuthContext.jsx`:
```javascript
import React, { createContext, useState, useEffect } from 'react';
import {jwtDecode} from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 > Date.now()) {
          setUser(decoded);
        } else {
          localStorage.removeItem('token');
        }
      } catch (error) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = (token) => {
    localStorage.setItem('token', token);
    const decoded = jwtDecode(token);
    setUser(decoded);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

#### Day 17: Service Request UI
**Components to create:**
- `CreateRequestForm.jsx`
- `RequestList.jsx`
- `RequestCard.jsx`
- `RequestDetails.jsx`

#### Day 18: Bidding Interface
**Components to create:**
- `SubmitBidForm.jsx`
- `BidList.jsx`
- `BidCard.jsx`
- `BidComparison.jsx`

#### Day 19: Payment & Messaging
**Components to create:**
- `PaymentModal.jsx` (with Stripe Elements)
- `ChatWindow.jsx`
- `MessageList.jsx`

**Stripe Frontend Setup:**
```bash
npm install @stripe/stripe-js @stripe/react-stripe-js
```

#### Day 20: Integration & Deployment
**Deployment Steps:**

**Backend (AWS EC2):**
```bash
# Package Spring Boot app
mvn clean package

# Upload JAR to EC2
scp target/reverse-auction-service-1.0.0.jar ec2-user@your-ec2-ip:/home/ec2-user/

# SSH to EC2 and run
ssh ec2-user@your-ec2-ip
nohup java -jar reverse-auction-service-1.0.0.jar &
```

**Frontend (Netlify):**
```bash
npm run build
# Drag and drop 'build' folder to Netlify
# Or connect GitHub repo
```

---

## 📝 Complete API Endpoints Reference

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/auth/register | Register new user | No |
| POST | /api/auth/login | Login user | No |
| GET | /api/auth/validate | Validate token | Yes |

### Service Requests
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/requests | Create request | Yes (Client) |
| GET | /api/requests | List requests | No |
| GET | /api/requests/{id} | Get request | No |
| PUT | /api/requests/{id} | Update request | Yes (Client) |
| DELETE | /api/requests/{id} | Delete request | Yes (Client) |
| POST | /api/requests/{id}/attachments | Upload file | Yes |

### Bids
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/bids | Submit bid | Yes (Provider) |
| GET | /api/bids/request/{id} | Get bids | Yes |
| PUT | /api/bids/{id}/accept | Accept bid | Yes (Client) |
| PUT | /api/bids/{id}/withdraw | Withdraw bid | Yes (Provider) |
| GET | /api/bids/my-bids | My bids | Yes (Provider) |

### Payments
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/payments/create-payment-intent | Create payment | Yes |
| POST | /api/payments/escrow | Hold in escrow | Yes |
| POST | /api/payments/release | Release payment | Yes |
| POST | /api/payments/webhook | Stripe webhook | No |

### Reviews
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/reviews | Submit review | Yes |
| GET | /api/reviews/provider/{id} | Provider reviews | No |

### Messages
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/messages | Send message | Yes |
| GET | /api/messages/conversation/{id} | Get messages | Yes |
| PUT | /api/messages/{id}/read | Mark as read | Yes |

---

## 🔐 Environment Variables

**Backend (.env or application.properties):**
```properties
# Database
spring.datasource.url=jdbc:mysql://your-rds-endpoint:3306/reverse_auction_db
spring.datasource.username=admin
spring.datasource.password=your-password

# JWT
jwt.secret=your-super-secret-key-min-256-bits
jwt.expiration=86400000

# AWS
aws.access.key.id=YOUR_ACCESS_KEY
aws.secret.access.key=YOUR_SECRET_KEY
aws.s3.bucket.name=reverse-auction-files
aws.s3.region=us-east-1

# Stripe
stripe.api.key=sk_test_...
stripe.webhook.secret=whsec_...

# Email
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

**Frontend (.env):**
```
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_...
```

---

## 🧪 Testing with Postman

### 1. Register User
```
POST http://localhost:8080/api/auth/register
Body (JSON):
{
  "email": "client@example.com",
  "password": "password123",
  "fullName": "John Client",
  "phone": "+1234567890",
  "role": "CLIENT"
}
```

### 2. Login
```
POST http://localhost:8080/api/auth/login
Body (JSON):
{
  "email": "client@example.com",
  "password": "password123"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "email": "client@example.com",
  "role": "CLIENT"
}
```

### 3. Create Service Request (with token)
```
POST http://localhost:8080/api/requests
Headers:
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

Body (JSON):
{
  "title": "Need Logo Design",
  "description": "Looking for a modern logo for my startup",
  "categoryId": 1,
  "budgetMin": 100,
  "budgetMax": 500,
  "deadline": "2026-03-15",
  "isRemote": true
}
```

---

## 🎨 UI/UX Suggestions

### Color Scheme
- Primary: `#3B82F6` (Blue)
- Secondary: `#10B981` (Green)
- Accent: `#F59E0B` (Amber)
- Background: `#F9FAFB`
- Text: `#1F2937`

### Key Pages
1. **Landing Page**: Hero section, how it works, categories
2. **Browse Requests**: Filterable list with search
3. **Request Details**: Full description, bids list, chat
4. **Provider Dashboard**: Active bids, earnings, profile
5. **Client Dashboard**: Posted requests, accepted bids, payments

---

## 📦 Deployment Checklist

- [ ] Backend deployed on AWS EC2 / Azure
- [ ] MySQL database on AWS RDS / Azure Database
- [ ] S3 bucket configured for file uploads
- [ ] Stripe webhooks configured
- [ ] Frontend deployed on Netlify / Vercel
- [ ] Environment variables set
- [ ] HTTPS enabled (SSL certificate)
- [ ] CORS configured properly
- [ ] Domain connected (optional)

---

## 🚧 Future Enhancements (Post-MVP)

1. Real-time notifications (WebSocket)
2. Advanced search with Elasticsearch
3. Video call integration for consultations
4. Mobile app (React Native)
5. AI-powered bid suggestions
6. Reputation badges and certifications
7. Recurring service subscriptions
8. Multi-language support

---

## 🐛 Common Issues & Solutions

### CORS Error
```java
// In SecurityConfig.java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000"));
    // ...
}
```

### JWT Token Not Working
- Check token expiration
- Verify secret key matches
- Ensure Bearer prefix in header

### File Upload Fails
- Check S3 bucket permissions
- Verify IAM credentials
- Check file size limits

---

## 📞 Support

For questions or issues during development:
1. Check console logs (backend & frontend)
2. Review API documentation (Swagger)
3. Test endpoints with Postman
4. Debug with breakpoints in IDE

---

**Good luck with your project! 🚀**

You have 20 days to build this. Focus on core features first, then add enhancements. Remember to commit code regularly and test thoroughly.
