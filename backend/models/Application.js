// models/Application.js
// Tracks which student applied to which job, and the status

const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema(
  {
    // Reference to the student who applied
    // ObjectId is like a foreign key in SQL
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // refers to User collection
      required: true,
    },
    // Reference to the job applied for
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job', // refers to Job collection
      required: true,
    },
    // Application status - admin updates this
    status: {
      type: String,
      enum: ['applied', 'under-review', 'selected', 'rejected'],
      default: 'applied',
    },
    // Cover letter or message from student
    coverLetter: {
      type: String,
      default: '',
    },
    // Match percentage calculated at time of application
    matchPercentage: {
      type: Number,
      default: 0,
    },
    // Admin's notes (not visible to student)
    adminNotes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a student can only apply ONCE to a job
// This is like a "unique together" constraint in SQL
ApplicationSchema.index({ student: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('Application', ApplicationSchema);
