# Khan Bike Modification (KBM) — Full-Stack MERN E-Commerce & Workshop Platform

A production-grade, full-stack MERN web application built for **Khan Bike Modification**, an elite motorcycle accessories, custom modification, and performance workshop.

---

## 🏍️ System Highlights

- **Frontend:** React 19 (Create React App 5.1.0), React Router 7, Lucide Icons, Vanilla CSS with custom Dark Automotive Design System (`#0a0a0d` Matte Black, `#00ff66` Neon Green accents, Rajdhani & Chakra Petch typography).
- **Backend:** Node.js, Express.js REST API, Mongoose 8.
- **Dedicated Database:** MongoDB database strictly isolated as `khan_bike_modification` with exact 9 prefixed collections (`kbm_*`).
- **Signature Two-Price System:** Dual pricing (`withoutFittingPrice` vs `withFittingPrice`) on every product line with server-side price enforcement.
- **Workshop Bay Scheduling Engine:** Live appointment booking with dynamic slot capacity, collision prevention, and instant reference passes.
- **Dual Payment Gateway Architecture:** Razorpay online payment integration with HMAC-SHA256 signature verification and simulated test-mode fallback, plus Cash on Delivery / Pay at Workshop.
- **Media Engine:** Cloudinary cloud storage integration with local disk fallback (`/uploads`) and 5MB validation.
- **Admin Control Centre:** Secure JWT-authenticated dashboard, product catalogue CRUD, order management, appointment scheduling, live customer enquiries, and dynamic site CMS.
- **Instant WhatsApp Integration:** Fixed floating WhatsApp button on all customer screens with pre-filled context-aware inquiries (Product inquiry, Booking help, General advice).

---

## 🗄️ Database Architecture (`khan_bike_modification`)

The system strictly interacts with the dedicated database `khan_bike_modification` and validates the connection string on server launch. The 9 dedicated collections are:

| Collection Name | Model File | Description |
| :--- | :--- | :--- |
| `kbm_admins` | `backend/models/Admin.js` | Admin credentials with bcrypt-hashed passwords and last login tracking |
| `kbm_products` | `backend/models/Product.js` | Products with Two-Price architecture, bike compatibility, stock, and media |
| `kbm_categories` | `backend/models/Category.js` | Product categories with active status and slug routing |
| `kbm_services` | `backend/models/Service.js` | Workshop modification packages with duration, starting price, and features |
| `kbm_orders` | `backend/models/Order.js` | Orders with snapshot line items, server-calculated totals, and tracking codes |
| `kbm_payments` | `backend/models/Payment.js` | Audit records for online payments with gateway transaction IDs |
| `kbm_appointments` | `backend/models/Appointment.js` | Workshop bay slot bookings with anti-collision checks and status |
| `kbm_site_content` | `backend/models/SiteContent.js` | Editable hero banners, workshop address, delivery fees, and contact info |
| `kbm_enquiries` | `backend/models/Enquiry.js` | Contact messages and workshop inquiries with status tracking |

---

## 💰 The Two-Price System Explained

In the motorcycle customisation industry, customers often choose between:
1. **DIY Delivery (Without Fitting):** Product is dispatched via courier to the customer's delivery address.
2. **In-Workshop Installation (With Fitting):** Customer rides into the Khan Bike Modification workshop, where certified mechanics professionally install the component.

### Server-Side Price Protection
- The frontend allows customers to toggle options seamlessly.
- **Security Check:** During checkout (`POST /api/orders`), the backend **completely ignores** client-submitted price values. For each item in the payload, the server fetches the verified price from MongoDB according to `selectedOption` (`without_fitting` -> `withoutFittingPrice`, `with_fitting` -> `withFittingPrice`), multiplies by the quantity, verifies stock availability, checks the threshold for free delivery, and generates the immutable order receipt.

---

## 🗓️ Workshop Bay Slot Scheduling Engine

- **Operating Hours:** Tuesday – Sunday, 10:00 AM – 08:00 PM (Monday Closed).
- **Capacity:** Maximum **2 bikes per 2-hour slot** across workshop bays.
- **Available Slots API:** `GET /api/appointments/available-slots?date=YYYY-MM-DD` queries `kbm_appointments`, aggregates booked counts for pending/confirmed appointments, and reports live availability flags for each slot.
- **Collision Prevention:** Submitting an appointment checks available capacity atomically before confirming. If a slot fills up, the server rejects the request with an error and prompts the customer to select another slot.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18.x or v20.x+)
- MongoDB Community Server running locally on `mongodb://127.0.0.1:27017`

### 1. Backend Setup

```bash
cd d:\KBM\backend
npm install
```

Configure your environment variables in `d:\KBM\backend\.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/khan_bike_modification
JWT_SECRET=kbm_super_secret_jwt_key_2026_khan_bike_modification
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000

# Optional Razorpay credentials (falls back to simulated test mode if omitted)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# Optional Cloudinary credentials (falls back to local /uploads disk storage if omitted)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Seed initial database content (admin user, categories, products with two-price system, services, site settings):
```bash
npm run seed
```

Start the backend server:
```bash
npm start
# Server will run on http://localhost:5000
# Health check available at: http://localhost:5000/api/health
```

### 2. Frontend Setup

```bash
cd d:\KBM\frontend
npm install
npm start
# Client will open on http://localhost:3000
```

---

## 🔐 Default Admin Credentials

- **Admin Login URL:** `http://localhost:3000/admin/login`
- **Email:** `admin@khanbikemodification.com`
- **Password:** `Admin@KBM2026!`

---

## 📡 REST API Reference

### Public Customer Endpoints
- `GET /api/health` — System status and collection audit
- `GET /api/content` — Hero banners, workshop hours, address, and delivery thresholds
- `GET /api/categories` — Product category catalogue
- `GET /api/products` — Filterable catalogue (`?category=`, `?brand=`, `?search=`, `?minPrice=`, `?maxPrice=`, `?sort=`)
- `GET /api/products/:slug` — Single product details and two-price options
- `GET /api/services` — Modification service packages
- `POST /api/orders` — Create new order with server-side price validation
- `GET /api/orders/:orderRef` — View order receipt and tracking status
- `GET /api/appointments/available-slots?date=YYYY-MM-DD` — Real-time bay slot availability
- `POST /api/appointments` — Book workshop bay appointment
- `GET /api/appointments/:bookingRef` — View booking pass
- `POST /api/enquiries` — Submit workshop contact query
- `POST /api/payments/create-order` — Initialize Razorpay transaction
- `POST /api/payments/verify` — Verify Razorpay payment signature

### Protected Admin Endpoints (`Authorization: Bearer <token>`)
- `POST /api/auth/login` — Admin login and JWT generation
- `GET /api/auth/me` — Verify authenticated admin session
- `PUT /api/auth/update-password` — Change password with bcrypt verification
- `GET /api/dashboard/stats` — Revenue, order totals, appointments, enquiries, low-stock alerts
- `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` — Product CRUD
- `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` — Category CRUD
- `POST /api/services`, `PUT /api/services/:id`, `DELETE /api/services/:id` — Services CRUD
- `GET /api/orders/admin/all`, `PUT /api/orders/:id/status` — Order processing & dispatch
- `GET /api/payments/admin/all` — Audit transactions
- `GET /api/appointments/admin/all`, `PUT /api/appointments/:id/status`, `PUT /api/appointments/:id/reschedule` — Workshop bay schedule management
- `GET /api/enquiries/admin/all`, `PUT /api/enquiries/:id/status` — Customer inquiries
- `PUT /api/content/admin/update` — Live site settings & content updates
- `POST /api/upload` — Media upload handler (Cloudinary / Local storage)

---

## 🎨 Automotive Design System Palette

| Token | Hex Value | Application |
| :--- | :--- | :--- |
| `Matte Black` | `#0a0a0d` | Core background and canvas |
| `Charcoal Card` | `#121217` | Cards, elevated surfaces, sidebars |
| `Metallic Grey` | `#2a2a36` | Borders, divider lines, inputs |
| `Neon Green` | `#00ff66` | Primary CTAs, active badges, highlights |
| `Amber / Yellow`| `#ffaa00` | Warning badges, workshop fitting callouts |
| `Electric Blue`| `#00c3ff` | Secondary highlights, appointment badges |
| `Pure White` | `#ffffff` | Primary headings and prominent labels |

---

## 🛠️ Verification & Test Summary

The system has undergone end-to-end browser and database testing:
- **Zero-Warning Production Build:** React production bundle compiled successfully (`npm run build` -> exit code 0).
- **Verified Browsing:** Tested Homepage, Shop catalogue filtering, Two-Price selector cards on Product Detail Page.
- **Verified Order Flow:** Placed order with server-calculated totals and stock deduction. Order reference displayed on confirmation page.
- **Verified Appointment Flow:** Reserved workshop bay slot with anti-collision checks. Booking pass displayed.
- **Verified Admin Management:** Admin authentication, real-time dashboard analytics, order status updates, and appointment approvals.
