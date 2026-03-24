// routes/applications.js
const express = require('express');
const router = express.Router();
const {
  applyForJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
  getAllApplications,
  sendNotification,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

// Student routes
router.post('/apply/:jobId', protect, authorize('student'), applyForJob);
router.get('/my-applications', protect, authorize('student'), getMyApplications);

// Admin routes
router.get('/admin/all', protect, authorize('admin'), getAllApplications);
router.get('/job/:jobId', protect, authorize('admin'), getJobApplicants);
router.put('/:id/status', protect, authorize('admin'), updateApplicationStatus);
router.post('/notify/:studentId', protect, authorize('admin'), sendNotification);

module.exports = router;
