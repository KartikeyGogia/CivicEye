const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { connectDB } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const Category = require('./models/Category');
const seedDatabase = require('./utils/seedData');

// Import routes
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or serverless calls)
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        process.env.NODE_ENV !== 'production'
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Serve uploaded media without requiring a database connection.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Keep health checks available when the database is unavailable.
app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    return res.status(200).json({
      status: 'ok',
      service: 'Civic Eye API Server',
      database: 'connected',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  } catch (error) {
    const configurationMissing = error.code === 'DATABASE_CONFIG_MISSING';
    return res.status(503).json({
      status: 'unavailable',
      service: 'Civic Eye API Server',
      database: 'unavailable',
      message: configurationMissing
        ? 'Database connection is not configured.'
        : 'Database connection unavailable.',
    });
  }
});

// Ensure database connection is ready for incoming API requests (essential for serverless).
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error(`[Database Middleware Error] ${err.code || err.name}.`);
    return res.status(503).json({
      success: false,
      message:
        err.code === 'DATABASE_CONFIG_MISSING'
          ? 'Database connection is not configured.'
          : 'Database connection unavailable.',
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start server if not imported by tests and not running as a Vercel serverless function
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  connectDB().then(async () => {
    // Auto-seed if database is empty
    try {
      const catCount = await Category.countDocuments();
      if (catCount === 0) {
        console.log('[Server] Database is empty. Seeding initial categories and sample demo data...');
        await seedDatabase(false);
      }
    } catch (e) {
      console.warn('[Server] Auto-seed check notice:', e.message);
    }

    app.listen(PORT, () => {
      console.log(`[Server] Civic Eye API running on http://localhost:${PORT}`);
    });
  }).catch((err) => {
    console.error(`[Server Startup Error] ${err.code || err.name}.`);
    process.exitCode = 1;
  });
}

module.exports = app;
