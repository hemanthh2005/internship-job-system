// utils/seedData.js
// Run this script to populate your database with sample data for testing
// Usage: node utils/seedData.js

require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/internship_job_db');
  console.log('✅ Connected to MongoDB');
};

const seedDatabase = async () => {
  await connectDB();

  const User = require('../models/User');
  const Job = require('../models/Job');

  // Clear existing data
  await User.deleteMany({});
  await Job.deleteMany({});
  console.log('🧹 Cleared existing data');

  // Create admin user
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'admin123',
    role: 'admin',
  });
  console.log('👑 Admin created: admin@demo.com / admin123');

  // Create student users
  await User.create({
    name: 'Rahul Sharma',
    email: 'student@demo.com',
    password: 'password123',
    role: 'student',
    skills: ['React', 'JavaScript', 'Node.js', 'MongoDB', 'HTML', 'CSS', 'Git'],
    profile: { college: 'IIT Bombay', degree: 'B.Tech CSE', graduationYear: 2025, cgpa: 8.5 },
  });
  console.log('👨‍🎓 Student created: student@demo.com / password123');

  // Create sample jobs
  const jobs = [
    {
      title: 'Frontend Developer Intern',
      company: 'Google',
      description: 'Work on cutting-edge web applications using React.js. You will collaborate with senior engineers to build UI components, implement features, and optimize performance. Ideal for students passionate about web development.',
      requiredSkills: ['React', 'JavaScript', 'CSS', 'HTML', 'Git'],
      type: 'internship',
      location: 'Bangalore',
      duration: '3 months',
      stipend: '₹25,000/month',
      openings: 5,
      postedBy: admin._id,
    },
    {
      title: 'Full Stack Developer Intern',
      company: 'Flipkart',
      description: 'Build and maintain full-stack e-commerce features. Work with React on the frontend and Node.js/Express on the backend. Experience with MongoDB is a plus.',
      requiredSkills: ['Node.js', 'React', 'MongoDB', 'Express', 'JavaScript'],
      type: 'internship',
      location: 'Bangalore',
      duration: '6 months',
      stipend: '₹30,000/month',
      openings: 3,
      postedBy: admin._id,
    },
    {
      title: 'Python Developer Intern',
      company: 'Amazon',
      description: 'Develop data pipelines and automation scripts using Python. Work with AWS services and machine learning tools. Great opportunity to learn cloud computing.',
      requiredSkills: ['Python', 'AWS', 'Machine Learning', 'SQL', 'Git'],
      type: 'internship',
      location: 'Remote',
      duration: '3 months',
      stipend: '₹20,000/month',
      openings: 10,
      postedBy: admin._id,
    },
    {
      title: 'Data Science Intern',
      company: 'Microsoft',
      description: 'Analyze large datasets and build predictive models. You will work with Python, Pandas, and machine learning frameworks. Present insights to stakeholders.',
      requiredSkills: ['Python', 'Machine Learning', 'Pandas', 'Numpy', 'Data Analysis'],
      type: 'internship',
      location: 'Hyderabad',
      duration: '6 months',
      stipend: '₹35,000/month',
      openings: 4,
      postedBy: admin._id,
    },
    {
      title: 'Backend Developer — Full Time',
      company: 'Zomato',
      description: 'Join our backend team to build scalable APIs for our food delivery platform. Work with Node.js, Express, and MongoDB at scale.',
      requiredSkills: ['Node.js', 'Express', 'MongoDB', 'Redis', 'Docker'],
      type: 'job',
      location: 'Gurugram',
      duration: 'Full-time',
      stipend: '₹12 LPA',
      openings: 2,
      postedBy: admin._id,
    },
    {
      title: 'React Native Developer Intern',
      company: 'Swiggy',
      description: 'Build mobile app features for iOS and Android using React Native. Collaborate with design team to implement pixel-perfect UIs.',
      requiredSkills: ['React Native', 'JavaScript', 'React', 'Mobile', 'Git'],
      type: 'internship',
      location: 'Bangalore',
      duration: '4 months',
      stipend: '₹22,000/month',
      openings: 6,
      postedBy: admin._id,
    },
    {
      title: 'DevOps Intern',
      company: 'Infosys',
      description: 'Learn and implement CI/CD pipelines, container orchestration with Kubernetes, and cloud deployments on AWS.',
      requiredSkills: ['Docker', 'Kubernetes', 'AWS', 'Linux', 'CI/CD'],
      type: 'internship',
      location: 'Pune',
      duration: '3 months',
      stipend: '₹18,000/month',
      openings: 8,
      postedBy: admin._id,
    },
    {
      title: 'Java Developer Intern',
      company: 'TCS',
      description: 'Develop enterprise Java applications using Spring Boot. Work with relational databases, REST APIs, and microservices architecture.',
      requiredSkills: ['Java', 'Spring Boot', 'MySQL', 'REST API', 'Git'],
      type: 'internship',
      location: 'Chennai',
      duration: '6 months',
      stipend: '₹15,000/month',
      openings: 15,
      postedBy: admin._id,
    },
  ];

  await Job.insertMany(jobs);
  console.log(`💼 Created ${jobs.length} sample jobs`);

  console.log('\n✨ Database seeded successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔑 Login credentials:');
  console.log('   Admin:   admin@demo.com   / admin123');
  console.log('   Student: student@demo.com / password123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await mongoose.connection.close();
  process.exit(0);
};

seedDatabase().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
