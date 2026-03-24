// routes/jobs.js
const express = require('express');
const router = express.Router();
const {
  getAllJobs,
  getJobById,
  getRecommendations,
  createJob,
  updateJob,
  deleteJob,
  adminGetAllJobs,
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getAllJobs);
router.get('/:id', getJobById);

// Student routes (must be logged in)
router.get('/student/recommendations', protect, authorize('student'), getRecommendations);

// Admin routes (must be admin)
router.get('/admin/all', protect, authorize('admin'), adminGetAllJobs);
router.post('/', protect, authorize('admin'), createJob);
router.put('/:id', protect, authorize('admin'), updateJob);
router.delete('/:id', protect, authorize('admin'), deleteJob);

module.exports = router;
