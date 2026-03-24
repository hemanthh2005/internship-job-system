// utils/recommendation.js
// THE RECOMMENDATION ALGORITHM
// This calculates how well a student's skills match a job's requirements
//
// ALGORITHM EXPLANATION:
// ========================
// Imagine job needs: ["React", "Node.js", "MongoDB", "JavaScript"] (4 skills)
// Student has:       ["React", "JavaScript", "Python", "HTML"]
//
// Matching skills: ["React", "JavaScript"] = 2 matches
// Match % = (2 matched / 4 required) * 100 = 50%
//
// We then rank all jobs by this percentage and return top matches.

// ============================================================
// Calculate match percentage between student skills and job
// ============================================================
const calculateMatchPercentage = (studentSkills, jobRequiredSkills) => {
  // Handle edge case: if job has no required skills, it's a 100% match (open to all)
  if (!jobRequiredSkills || jobRequiredSkills.length === 0) return 100;
  // Handle edge case: if student has no skills, 0% match
  if (!studentSkills || studentSkills.length === 0) return 0;

  // Normalize both arrays to lowercase for comparison
  // ["React", "NODE.JS"] → ["react", "node.js"]
  const normalizedStudentSkills = studentSkills.map((s) => s.toLowerCase().trim());
  const normalizedJobSkills = jobRequiredSkills.map((s) => s.toLowerCase().trim());

  // Count how many required skills the student has
  let matchCount = 0;
  const matchedSkills = [];
  const missingSkills = [];

  normalizedJobSkills.forEach((jobSkill) => {
    // Check if student has this skill (exact match or partial match)
    const hasSkill = normalizedStudentSkills.some(
      (studentSkill) =>
        studentSkill === jobSkill || // exact: "react" === "react"
        studentSkill.includes(jobSkill) || // partial: "reactjs" includes "react"
        jobSkill.includes(studentSkill) // partial: "react" includes "react"
    );

    if (hasSkill) {
      matchCount++;
      matchedSkills.push(jobSkill);
    } else {
      missingSkills.push(jobSkill);
    }
  });

  // Calculate percentage: matched / total required * 100
  const percentage = Math.round((matchCount / normalizedJobSkills.length) * 100);

  return { percentage, matchedSkills, missingSkills };
};

// ============================================================
// Get recommended jobs for a student
// Returns jobs sorted by match percentage (highest first)
// ============================================================
const getRecommendedJobs = (studentSkills, jobs) => {
  // Map each job to include its match details
  const jobsWithMatch = jobs.map((job) => {
    const matchResult = calculateMatchPercentage(
      studentSkills,
      job.requiredSkills
    );

    // matchResult could be a number (100) or object, handle both
    const percentage =
      typeof matchResult === 'number' ? matchResult : matchResult.percentage;
    const matchedSkills =
      typeof matchResult === 'object' ? matchResult.matchedSkills : [];
    const missingSkills =
      typeof matchResult === 'object' ? matchResult.missingSkills : [];

    return {
      ...job.toObject(), // convert Mongoose document to plain JS object
      matchPercentage: percentage,
      matchedSkills,
      missingSkills,
    };
  });

  // Sort by match percentage - highest first
  // a.matchPercentage - b.matchPercentage gives descending order
  const sorted = jobsWithMatch.sort(
    (a, b) => b.matchPercentage - a.matchPercentage
  );

  // Add a "recommendation label" based on percentage
  return sorted.map((job) => ({
    ...job,
    recommendationLabel: getRecommendationLabel(job.matchPercentage),
  }));
};

// Helper: Label based on match %
const getRecommendationLabel = (percentage) => {
  if (percentage >= 80) return 'Excellent Match';
  if (percentage >= 60) return 'Good Match';
  if (percentage >= 40) return 'Fair Match';
  if (percentage >= 20) return 'Partial Match';
  return 'Low Match';
};

module.exports = { calculateMatchPercentage, getRecommendedJobs };
