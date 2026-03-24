// server.js
// THE MAIN ENTRY POINT of our backend
// This file sets up Express and starts the server

// Load environment variables from .env file
// MUST be first thing to run before anything else
require('dotenv').config();

const express = require('express');
const cors = require('cors'); // allows frontend to talk to backend
const path = require('path');
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB();

// Create Express app
const app = express();

// ============================================================
// MIDDLEWARE SETUP
// Middleware runs on EVERY request before reaching routes
// ============================================================

// CORS: Allow requests from our React frontend (port 3000)
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));

// Body Parser: Parse incoming JSON data
// Without this, req.body would be undefined
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Files: Serve uploaded resumes
// If someone requests /uploads/resumes/file.pdf, serve it from disk
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============================================================
// ROUTES
// Each route file handles a different section of the API
// ============================================================

app.use('/api/auth', require('./routes/auth'));           // /api/auth/login, /api/auth/register
app.use('/api/resume', require('./routes/resume'));       // /api/resume/upload
app.use('/api/jobs', require('./routes/jobs'));           // /api/jobs, /api/jobs/:id
app.use('/api/applications', require('./routes/applications')); // /api/applications/apply/:jobId

// Health check route - tells you the server is running
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🚀 Server is running!',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler - if no route matched
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found.`,
  });
});

// Global error handler - catches any unhandled errors
app.use((err, req, res, next) => {
  console.error('Global Error:', err.stack);

  // Handle multer errors (file upload errors)
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'File too large. Max 5MB allowed.' });
    }
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ============================================================
// START SERVER
// ============================================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║   🎓 Internship & Job System API     ║
  ║   Server running on port ${PORT}        ║
  ║   http://localhost:${PORT}              ║
  ╚══════════════════════════════════════╝
  `);
});

module.exports = app;
