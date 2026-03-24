// models/User.js
// This defines the "shape" of a User document in MongoDB
// Think of it like a form template - every user must fill in these fields

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // Used to encrypt passwords

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true, // removes extra spaces
    },
    email: {
      type: String,
      required: [true, 'Please provide your email'],
      unique: true, // no two users can have same email
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false, // password won't be returned in queries by default (security!)
    },
    role: {
      type: String,
      enum: ['student', 'admin'], // only these two values allowed
      default: 'student',
    },
    // Skills extracted from resume - stored as an array of strings
    // Example: ["JavaScript", "Python", "React", "MongoDB"]
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    // Path to uploaded resume file
    resumePath: {
      type: String,
      default: null,
    },
    // Student profile info
    profile: {
      phone: String,
      college: String,
      degree: String,
      graduationYear: Number,
      cgpa: Number,
      bio: String,
    },
    // Notifications for this user
    notifications: [
      {
        message: String,
        isRead: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true, // automatically adds createdAt and updatedAt fields
  }
);

// MIDDLEWARE: This runs BEFORE saving a user to DB
// It hashes (encrypts) the password so we never store plain text passwords
UserSchema.pre('save', async function (next) {
  // Only hash password if it was changed (not on profile updates)
  if (!this.isModified('password')) return next();

  // bcrypt.genSalt(10) creates a "salt" - random data added to password before hashing
  // Higher number = more secure but slower. 10 is a good balance.
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// METHOD: Compare entered password with hashed password in DB
// Returns true if passwords match, false otherwise
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
