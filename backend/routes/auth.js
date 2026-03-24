// routes/auth.js
const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  markNotificationsRead,
  createAdmin,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public routes (no login needed)
router.post('/register', register);
router.post('/login', login);
router.post('/create-admin', createAdmin); // For initial setup

// Protected routes (must be logged in)
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/mark-notifications-read', protect, markNotificationsRead);

module.exports = router;
