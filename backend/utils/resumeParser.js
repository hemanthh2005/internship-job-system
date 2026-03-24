// utils/resumeParser.js
// This is the CORE feature - extracts skills from uploaded resume files
// Think of it like a smart highlighter that finds skill keywords in text

const pdfParse = require('pdf-parse');
const mammoth = require('mammoth'); // for .docx files
const fs = require('fs');

// ============================================================
// MASTER SKILLS DATABASE
// These are categorized skills we look for in resumes
// You can add more skills to each category!
// ============================================================
const SKILLS_DATABASE = {
  // Programming Languages
  languages: [
    'javascript', 'python', 'java', 'c++', 'c#', 'c', 'ruby', 'php', 'swift',
    'kotlin', 'go', 'golang', 'rust', 'typescript', 'scala', 'r', 'matlab',
    'perl', 'dart', 'bash', 'shell', 'sql', 'html', 'css',
  ],

  // Frontend Technologies
  frontend: [
    'react', 'reactjs', 'react.js', 'angular', 'angularjs', 'vue', 'vuejs',
    'vue.js', 'next.js', 'nextjs', 'gatsby', 'jquery', 'bootstrap', 'tailwind',
    'tailwindcss', 'sass', 'less', 'webpack', 'redux', 'graphql', 'svelte',
  ],

  // Backend Technologies
  backend: [
    'node.js', 'nodejs', 'express', 'expressjs', 'django', 'flask', 'fastapi',
    'spring', 'spring boot', 'laravel', 'rails', 'ruby on rails', 'asp.net',
    '.net', 'nestjs', 'nest.js', 'fastify',
  ],

  // Databases
  databases: [
    'mongodb', 'mysql', 'postgresql', 'postgres', 'sqlite', 'redis',
    'cassandra', 'firebase', 'dynamodb', 'oracle', 'mssql', 'mariadb',
    'elasticsearch', 'neo4j',
  ],

  // Cloud & DevOps
  cloud: [
    'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'jenkins',
    'terraform', 'ansible', 'ci/cd', 'github actions', 'linux', 'nginx',
    'apache', 'heroku', 'vercel', 'netlify',
  ],

  // Data Science & ML
  datascience: [
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras',
    'scikit-learn', 'pandas', 'numpy', 'matplotlib', 'seaborn', 'opencv',
    'nlp', 'natural language processing', 'computer vision', 'data analysis',
    'data visualization', 'tableau', 'power bi', 'spark', 'hadoop',
  ],

  // Mobile
  mobile: [
    'android', 'ios', 'react native', 'flutter', 'xamarin', 'ionic',
    'swift', 'objective-c',
  ],

  // Tools & Others
  tools: [
    'git', 'github', 'gitlab', 'bitbucket', 'jira', 'postman', 'figma',
    'photoshop', 'rest api', 'restful', 'api', 'microservices', 'agile',
    'scrum', 'oops', 'object oriented', 'data structures', 'algorithms',
    'system design', 'unit testing', 'jest', 'mocha',
  ],
};

// Flatten all skills into one big array for easy searching
// ["javascript", "python", "react", "node.js", ...]
const ALL_SKILLS = Object.values(SKILLS_DATABASE).flat();

// ============================================================
// MAIN FUNCTION: Extract text from PDF or DOCX file
// ============================================================
const extractTextFromFile = async (filePath, mimeType) => {
  try {
    if (mimeType === 'application/pdf' || filePath.endsWith('.pdf')) {
      // Read the PDF file as binary data (Buffer)
      const dataBuffer = fs.readFileSync(filePath);
      // pdf-parse extracts all text from the PDF
      const data = await pdfParse(dataBuffer);
      return data.text; // returns the full text content

    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      filePath.endsWith('.docx')
    ) {
      // mammoth converts DOCX to plain text
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    }

    return '';
  } catch (error) {
    console.error('Error extracting text from file:', error);
    return '';
  }
};

// ============================================================
// CORE ALGORITHM: Find skills in the extracted text
// ============================================================
const extractSkillsFromText = (text) => {
  // Convert to lowercase for case-insensitive matching
  // "JavaScript" === "javascript" === "JAVASCRIPT"
  const lowerText = text.toLowerCase();

  const foundSkills = [];

  ALL_SKILLS.forEach((skill) => {
    // Use word boundary regex so "c" doesn't match inside "react"
    // \b means "word boundary" - start/end of a word
    const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');

    if (regex.test(lowerText) && !foundSkills.includes(skill)) {
      // Capitalize the first letter for display
      // "javascript" → "JavaScript"
      const formattedSkill = skill
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      // Handle special cases like "node.js" → "Node.js"
      foundSkills.push(formattedSkill);
    }
  });

  return foundSkills;
};

// ============================================================
// EXPORTED FUNCTION: Main entry point for resume parsing
// ============================================================
const parseResume = async (filePath, mimeType) => {
  // Step 1: Get all text from the file
  const text = await extractTextFromFile(filePath, mimeType);

  if (!text) {
    return { skills: [], text: '' };
  }

  // Step 2: Extract skills from the text
  const skills = extractSkillsFromText(text);

  console.log(`📄 Resume parsed. Found ${skills.length} skills:`, skills);

  return { skills, text };
};

module.exports = { parseResume, extractSkillsFromText };
