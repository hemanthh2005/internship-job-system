// controllers/jobController.js
// Handles all job-related operations

const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const { getRecommendedJobs, calculateMatchPercentage } = require('../utils/recommendation');

// ============================================================
// @route   GET /api/jobs
// @desc    Get all active jobs (with optional filters)
// @access  Public
// ============================================================
exports.getAllJobs = async (req, res) => {
  try {
    // Query parameters for filtering
    const { type, search, page = 1, limit = 10 } = req.query;

    // Build filter object dynamically
    const filter = { isActive: true };

    if (type) filter.type = type; // filter by "internship", "job", "part-time"

    if (search) {
      // Search in title, company, or description
      filter.$or = [
        { title: { $regex: search, $options: 'i' } }, // 'i' = case insensitive
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination: page 1 shows items 1-10, page 2 shows 11-20, etc.
    const skip = (page - 1) * limit;

    const jobs = await Job.find(filter)
      .populate('postedBy', 'name email') // get admin's name/email instead of just ID
      .sort({ createdAt: -1 }) // newest first
      .skip(skip)
      .limit(Number(limit));

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      count: jobs.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      jobs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   GET /api/jobs/recommendations
// @desc    Get jobs recommended for logged-in student
// @access  Private (Student)
// ============================================================
exports.getRecommendations = async (req, res) => {
  try {
    const student = await User.findById(req.user._id);

    if (!student.skills || student.skills.length === 0) {
      return res.json({
        success: true,
        message: 'Upload your resume to get personalized recommendations!',
        jobs: [],
      });
    }

    // Get all active jobs
    const allJobs = await Job.find({ isActive: true });

    // Use our recommendation algorithm to rank jobs by skill match
    const recommendedJobs = getRecommendedJobs(student.skills, allJobs);

    // Only return jobs with at least 1% match (filter out completely irrelevant)
    const filteredJobs = recommendedJobs.filter((job) => job.matchPercentage > 0);

    res.json({
      success: true,
      studentSkills: student.skills,
      count: filteredJobs.length,
      jobs: filteredJobs,
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   GET /api/jobs/:id
// @desc    Get single job details
// @access  Public
// ============================================================
exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email');

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   POST /api/jobs
// @desc    Create a new job posting
// @access  Private (Admin only)
// ============================================================
exports.createJob = async (req, res) => {
  try {
    const { title, company, description, requiredSkills, type, location, duration, stipend, deadline, openings } = req.body;

    const job = await Job.create({
      title,
      company,
      description,
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : requiredSkills.split(',').map(s => s.trim()),
      type,
      location,
      duration,
      stipend,
      deadline,
      openings,
      postedBy: req.user._id, // the admin creating this job
    });

    res.status(201).json({
      success: true,
      message: 'Job posted successfully!',
      job,
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   PUT /api/jobs/:id
// @desc    Update a job posting
// @access  Private (Admin only)
// ============================================================
exports.updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    // Handle requiredSkills: could be array or comma-separated string
    if (req.body.requiredSkills && typeof req.body.requiredSkills === 'string') {
      req.body.requiredSkills = req.body.requiredSkills.split(',').map(s => s.trim());
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, message: 'Job updated successfully!', job });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   DELETE /api/jobs/:id
// @desc    Delete a job posting
// @access  Private (Admin only)
// ============================================================
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    await Job.findByIdAndDelete(req.params.id);

    // Also delete all applications for this job
    await Application.deleteMany({ job: req.params.id });

    res.json({ success: true, message: 'Job and related applications deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   GET /api/jobs/admin/all
// @desc    Admin: Get all jobs (including inactive)
// @access  Private (Admin only)
// ============================================================
exports.adminGetAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    // For each job, get the count of applications
    const jobsWithCount = await Promise.all(
      jobs.map(async (job) => {
        const applicationCount = await Application.countDocuments({ job: job._id });
        return { ...job.toObject(), applicationCount };
      })
    );

    res.json({ success: true, count: jobs.length, jobs: jobsWithCount });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};
