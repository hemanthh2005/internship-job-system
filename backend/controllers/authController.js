// controllers/authController.js
// Controllers contain the LOGIC for each route
// Think of them as the "brain" that processes requests and sends responses

const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Helper function: Generate a JWT token for a user
// JWT = JSON Web Token - like a digital "pass" that proves user is logged in
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId }, // payload: data stored inside the token
    process.env.JWT_SECRET, // secret key used to sign the token
    { expiresIn: process.env.JWT_EXPIRE || '7d' } // token expires in 7 days
  );
};

// ============================================================
// @route   POST /api/auth/register
// @desc    Register a new student
// @access  Public (no login needed)
// ============================================================
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered. Please login.',
      });
    }

    // Don't allow registering as admin through public route
    const userRole = role === 'admin' ? 'student' : (role || 'student');

    // Create new user (password gets hashed automatically by our model middleware)
    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
    });

    // Generate JWT token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        skills: user.skills,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

// ============================================================
// @route   POST /api/auth/login
// @desc    Login user and return JWT token
// @access  Public
// ============================================================
exports.login = async (req, res) => {
  try {
    const { email, password, expectedRole } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      });
    }

    // Find user by email - include password (it's excluded by default)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Compare entered password with hashed password in DB
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Optional role guard used by separate student/admin login screens
    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        success: false,
        message: `This account is not allowed on the ${expectedRole} login page.`,
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        skills: user.skills,
        resumePath: user.resumePath,
        profile: user.profile,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// ============================================================
// @route   GET /api/auth/me
// @desc    Get current logged-in user's data
// @access  Private (requires token)
// ============================================================
exports.getMe = async (req, res) => {
  try {
    // req.user is set by our protect middleware
    const user = await User.findById(req.user._id);

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        skills: user.skills,
        resumePath: user.resumePath,
        profile: user.profile,
        notifications: user.notifications,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   PUT /api/auth/profile
// @desc    Update student profile
// @access  Private
// ============================================================
exports.updateProfile = async (req, res) => {
  try {
    const { name, profile } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, profile },
      { new: true, runValidators: true } // new: true returns updated document
    );

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        skills: user.skills,
        profile: user.profile,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   PUT /api/auth/mark-notification-read
// @desc    Mark notifications as read
// @access  Private
// ============================================================
exports.markNotificationsRead = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $set: { 'notifications.$[].isRead': true },
    });

    res.json({ success: true, message: 'Notifications marked as read.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   POST /api/auth/create-admin
// @desc    Create an admin account (for initial setup only)
// @access  Public (but should be disabled in production)
// ============================================================
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password, adminSecret } = req.body;

    // Check admin secret to prevent unauthorized admin creation
    if (adminSecret !== 'ADMIN_SECRET_2024') {
      return res.status(403).json({ success: false, message: 'Invalid admin secret.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already exists.' });
    }

    const admin = await User.create({ name, email, password, role: 'admin' });
    const token = generateToken(admin._id);

    res.status(201).json({
      success: true,
      message: 'Admin account created!',
      token,
      user: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};
