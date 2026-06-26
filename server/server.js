const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const seedDefaults = require('./database/seedDefaults');
require('dotenv').config();

const app = express();

// =========================
// Middleware
// =========================
const allowedOrigins = [
  'http://127.0.0.1:5500',
  'http://localhost:5500',
  'http://127.0.0.1:3000',
  'http://localhost:3000'
];

app.use(cors({
  origin(origin, callback) {
    // Allow requests with no origin (Postman, mobile apps, file://)
    if (!origin || origin === 'null' || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =========================
// MongoDB Connection
// =========================
const connectDB = async () => {
  try {
    console.log('[v0] Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[v0] Connected to MongoDB successfully');

    await seedDefaults();
  } catch (error) {
    console.error('[v0] MongoDB connection error:', error.message);

    // Exit only during local development
    if (process.env.NODE_ENV !== 'production') {
      process.exit(1);
    }
  }
};

connectDB();

// =========================
// Routes
// =========================
app.get('/', (req, res) => {
  res.send('Backend is running successfully!');
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/incidents', require('./routes/incidents'));
app.use('/api/hospitals', require('./routes/hospitals'));
app.use('/api/users', require('./routes/users'));

// =========================
// Health Check
// =========================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Remote Care API is running'
  });
});

// =========================
// Error Handler
// =========================
app.use((err, req, res, next) => {
  console.error('[v0] Error:', err.message);

  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// =========================
// Start Server (Local Only)
// =========================
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production') {
  const server = app.listen(PORT, () => {
    console.log(`[v0] Remote Care API running on http://localhost:${PORT}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(
        `[v0] Port ${PORT} is already in use. Stop the other backend server first or change the PORT.`
      );
      process.exit(1);
    }

    console.error('[v0] Server error:', error.message);
    process.exit(1);
  });
}

// =========================
// Export for Vercel
// =========================
module.exports = app;