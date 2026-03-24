// middleware/auth.js
// Middleware = code that runs BETWEEN a request and the final response
// This middleware checks if the user is logged in before allowing access to protected routes

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// protect: checks if user has a valid JWT token
// Use this on routes that require login
exports.protect = async (req, res, next) => {
  let token;

  // JWT tokens are sent in the Authorization header like:
  // Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Split "Bearer TOKEN" and take the TOKEN part
    token = req.headers.authorization.split(' ')[1];
  }

  // If no token found, user is not logged in
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Please login first.',
    });
  }

  try {
    // jwt.verify() decodes the token and checks if it's valid
    // If the token was tampered with or expired, it throws an error
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user from DB using the ID stored in the token
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Call next() to pass control to the next middleware/route handler
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token is invalid or expired. Please login again.',
    });
  }
};

// authorize: checks if user has the right ROLE
// Usage: authorize('admin') - only admins can access
// Usage: authorize('student', 'admin') - both can access
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized for this action.`,
      });
    }
    next();
  };
};
