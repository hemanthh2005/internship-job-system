// routes/resume.js
const express = require('express');
const router = express.Router();
const multer = require('multer'); // handles file uploads
const path = require('path');
const fs = require('fs');
const { uploadResume, updateSkills } = require('../controllers/resumeController');
const { protect, authorize } = require('../middleware/auth');

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads/resumes';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// MULTER CONFIGURATION
// Multer is middleware that handles multipart/form-data (file uploads)

// diskStorage: defines where and how to save files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); // save to uploads/resumes/
  },
  filename: (req, file, cb) => {
    // Create unique filename: userId_timestamp_originalname
    // Example: 64abc123_1704067200000_my-resume.pdf
    const uniqueName = `${req.user._id}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// fileFilter: only allow PDF and DOCX files
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); // accept file
  } else {
    cb(new Error('Only PDF and DOCX files are allowed!'), false); // reject file
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // max 5MB
});

// Routes
router.post('/upload', protect, authorize('student'), upload.single('resume'), uploadResume);
router.put('/skills', protect, authorize('student'), updateSkills);

module.exports = router;
