// controllers/applicationController.js
// Handles job applications - students apply, admins update status

const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { calculateMatchPercentage } = require('../utils/recommendation');

// ============================================================
// @route   POST /api/applications/apply/:jobId
// @desc    Student applies for a job
// @access  Private (Student only)
// ============================================================
exports.applyForJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const studentId = req.user._id;

    // Check if job exists and is active
    const job = await Job.findById(jobId);
    if (!job || !job.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Job not found or no longer accepting applications.',
      });
    }

    // Check if student already applied
    const existingApplication = await Application.findOne({
      student: studentId,
      job: jobId,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }

    // Get student's skills to calculate match %
    const student = await User.findById(studentId);

    // Calculate match percentage
    const matchResult = calculateMatchPercentage(student.skills, job.requiredSkills);
    const matchPercentage = typeof matchResult === 'object' ? matchResult.percentage : matchResult;

    // Create application
    const application = await Application.create({
      student: studentId,
      job: jobId,
      coverLetter: req.body.coverLetter || '',
      matchPercentage,
    });

    // Populate the application with job and student details for response
    await application.populate('job', 'title company type location');
    await application.populate('student', 'name email');

    res.status(201).json({
      success: true,
      message: `Successfully applied for "${job.title}" at ${job.company}!`,
      application,
      matchPercentage,
    });
  } catch (error) {
    // Handle duplicate key error (applied twice)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }
    console.error('Apply error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   GET /api/applications/my-applications
// @desc    Get all applications by logged-in student
// @access  Private (Student)
// ============================================================
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('job', 'title company type location stipend duration deadline requiredSkills')
      .sort({ createdAt: -1 }); // newest first

    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   GET /api/applications/job/:jobId
// @desc    Admin: Get all applicants for a specific job
// @access  Private (Admin only)
// ============================================================
exports.getJobApplicants = async (req, res) => {
  try {
    const applications = await Application.find({ job: req.params.jobId })
      .populate('student', 'name email skills profile resumePath')
      .populate('job', 'title company requiredSkills')
      .sort({ matchPercentage: -1 }); // highest match first

    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   PUT /api/applications/:id/status
// @desc    Admin: Update application status + notify student
// @access  Private (Admin only)
// ============================================================
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    // Valid statuses
    const validStatuses = ['applied', 'under-review', 'selected', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Use: applied, under-review, selected, rejected',
      });
    }

    // Find and update the application
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes: adminNotes || '' },
      { new: true }
    ).populate('student', 'name email notifications')
     .populate('job', 'title company');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    // Send notification to student
    const statusMessages = {
      'applied': `Your application for "${application.job.title}" at ${application.job.company} has been received.`,
      'under-review': `Your application for "${application.job.title}" at ${application.job.company} is under review.`,
      'selected': `🎉 Congratulations! You have been selected for "${application.job.title}" at ${application.job.company}!`,
      'rejected': `Your application for "${application.job.title}" at ${application.job.company} was not shortlisted this time. Keep trying!`,
    };

    // Add notification to student's notifications array
    await User.findByIdAndUpdate(application.student._id, {
      $push: {
        notifications: {
          message: statusMessages[status],
          isRead: false,
          createdAt: new Date(),
        },
      },
    });

    res.json({
      success: true,
      message: `Application status updated to "${status}" and student notified.`,
      application,
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   GET /api/applications/admin/all
// @desc    Admin: Get ALL applications across all jobs
// @access  Private (Admin only)
// ============================================================
exports.getAllApplications = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const applications = await Application.find(filter)
      .populate('student', 'name email skills')
      .populate('job', 'title company type')
      .sort({ createdAt: -1 });

    // Summary stats
    const stats = {
      total: applications.length,
      applied: applications.filter(a => a.status === 'applied').length,
      underReview: applications.filter(a => a.status === 'under-review').length,
      selected: applications.filter(a => a.status === 'selected').length,
      rejected: applications.filter(a => a.status === 'rejected').length,
    };

    res.json({ success: true, stats, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ============================================================
// @route   POST /api/applications/notify/:studentId
// @desc    Admin: Send custom notification to a student
// @access  Private (Admin only)
// ============================================================
exports.sendNotification = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Please provide a message.' });
    }

    const student = await User.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    await User.findByIdAndUpdate(req.params.studentId, {
      $push: {
        notifications: {
          message,
          isRead: false,
          createdAt: new Date(),
        },
      },
    });

    res.json({
      success: true,
      message: `Notification sent to ${student.name}.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};
