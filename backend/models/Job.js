// models/Job.js
// Defines the shape of a Job/Internship document in MongoDB

const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    // Skills required for this job - used for matching with student skills
    // Example: ["React", "Node.js", "MongoDB", "REST API"]
    requiredSkills: [
      {
        type: String,
        trim: true,
      },
    ],
    type: {
      type: String,
      enum: ['internship', 'job', 'part-time'],
      default: 'internship',
    },
    location: {
      type: String,
      default: 'Remote',
    },
    duration: {
      type: String, // e.g., "3 months", "6 months", "Full-time"
    },
    stipend: {
      type: String, // e.g., "₹15,000/month" or "Unpaid"
    },
    deadline: {
      type: Date, // Application deadline
    },
    openings: {
      type: Number,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true, // admin can deactivate a job posting
    },
    // Which admin posted this job
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Job', JobSchema);
