// controllers/resumeController.js
// Handles resume upload and skill extraction

const User = require('../models/User');
const { parseResume } = require('../utils/resumeParser');
const path = require('path');
const fs = require('fs');

// ============================================================
// @route   POST /api/resume/upload
// @desc    Upload resume and auto-extract skills
// @access  Private (Student only)
// ============================================================
exports.uploadResume = async (req, res) => {
  try {
    // req.file is set by multer middleware (defined in routes)
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF or DOCX file.',
      });
    }

    const filePath = req.file.path;
    const mimeType = req.file.mimetype;

    console.log(`📤 Resume uploaded: ${req.file.originalname}`);

    // Step 1: Parse the resume - extract text and find skills
    const { skills, text } = await parseResume(filePath, mimeType);

    // Step 2: Delete old resume file if exists (to save storage)
    const currentUser = await User.findById(req.user._id);
    if (currentUser.resumePath && fs.existsSync(currentUser.resumePath)) {
      fs.unlinkSync(currentUser.resumePath); // delete old file
    }

    // Step 3: Update user in DB with new resume path and extracted skills
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        resumePath: filePath,
        skills: skills,
      },
      { new: true }
    );

    res.json({
      success: true,
      message: `Resume uploaded successfully! Found ${skills.length} skills.`,
      skills: updatedUser.skills,
      resumePath: updatedUser.resumePath,
      skillCount: skills.length,
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing resume. Please try again.',
    });
  }
};

// ============================================================
// @route   PUT /api/resume/skills
// @desc    Manually update/add skills
// @access  Private (Student only)
// ============================================================
exports.updateSkills = async (req, res) => {
  try {
    const { skills } = req.body;

    if (!skills || !Array.isArray(skills)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide skills as an array.',
      });
    }

    // Clean up skills: trim whitespace, remove empty, remove duplicates
    const cleanedSkills = [...new Set(skills.map((s) => s.trim()).filter(Boolean))];

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { skills: cleanedSkills },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Skills updated successfully!',
      skills: user.skills,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};
