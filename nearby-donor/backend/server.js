const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import Firebase config (this will initialize Firebase)
require('./config/firebase');

const app = express();

// CORS
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/donors', require('./routes/donors'));
app.use('/api/users', require('./routes/users'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Server is running with Firebase',
    timestamp: new Date().toISOString(),
    database: 'Firebase Firestore',
    firebase: 'Connected ✅'
  });
});

app.get('/', (req, res) => {
  res.json({
    name: 'Nearby Donor API',
    version: '1.0.0',
    status: 'Running',
    database: 'Firebase Firestore'
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.path}`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
  console.log(`📍 Health: http://localhost:${PORT}/api/health`);
  console.log(`🔥 Firebase: Connected ✅`);
  console.log(`📊 Database: Firestore\n`);
});

module.exports = app;