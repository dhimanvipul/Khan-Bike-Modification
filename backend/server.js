require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');

// Warm initial MongoDB connection when module loads
connectDB().catch((err) => {
  console.error('[MongoDB Warmup Error]:', err.message);
});

const app = express();

// Trust Vercel / reverse-proxy headers so rate limiting works accurately
app.set('trust proxy', 1);

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// CORS configuration for local development and deployed frontend
const envOrigins = String(process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://khan-bike-modification.vercel.app',
    ...envOrigins
  ])
);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) {
      return callback(null, true);
    }
    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (
      allowedOrigins.includes(normalizedOrigin) ||
      /^https:\/\/khan-bike-modification(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(normalizedOrigin)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS origin not allowed: ${origin}`), false);
  },
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-customer-token'],
  credentials: true,
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Logging middleware
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Request body parsers (capture rawBody on Meta WhatsApp webhook for HMAC SHA-256 verification)
app.use(
  express.json({
    limit: '10mb',
    verify: (req, res, buf) => {
      if (req.originalUrl && req.originalUrl.startsWith('/api/whatsapp/webhook')) {
        req.rawBody = buf;
      }
    }
  })
);
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
  } catch (_) {
    // Report online API status even if DB warmup is still retrying
  }
  res.json({
    status: 'online',
    project: 'Khan Bike Modification',
    database: 'khan_bike_modification',
    collections: [
      'kbm_admins',
      'kbm_products',
      'kbm_categories',
      'kbm_services',
      'kbm_orders',
      'kbm_payments',
      'kbm_appointments',
      'kbm_site_content',
      'kbm_enquiries'
    ],
    timestamp: new Date()
  });
});

// Ensure active MongoDB connection before handling API requests (prevents cold-start 500s on serverless)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('[Database Connection Guard]:', error.message);
    res.status(500).json({
      success: false,
      message: 'Database connection is currently unavailable. Please try again.'
    });
  }
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/content', require('./routes/contentRoutes'));
app.use('/api/enquiries', require('./routes/enquiryRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/whatsapp', require('./routes/whatsappRoutes'));

// 404 handler for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: `API route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Server Error]:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`  KHAN BIKE MODIFICATION - API SERVER RUNNING          `);
    console.log(`  Port: ${PORT}                                       `);
    console.log(`  Database: khan_bike_modification                     `);
    console.log(`  Health Check: http://localhost:${PORT}/api/health    `);
    console.log(`=======================================================`);
  });
}

module.exports = app;
