# 🎓 Internship & Job Recommendation System

A full-stack web application that helps students find internships and jobs based on their skills extracted from their resume.

---

## 📁 COMPLETE FOLDER STRUCTURE

```
internship-job-system/
│
├── backend/                        ← Node.js + Express server
│   ├── config/
│   │   └── db.js                   ← MongoDB connection
│   ├── controllers/
│   │   ├── authController.js       ← Register, Login, Profile
│   │   ├── resumeController.js     ← Upload resume, extract skills
│   │   ├── jobController.js        ← CRUD jobs + recommendations
│   │   └── applicationController.js← Apply, view, update status
│   ├── middleware/
│   │   └── auth.js                 ← JWT protect + role authorize
│   ├── models/
│   │   ├── User.js                 ← MongoDB User schema
│   │   ├── Job.js                  ← MongoDB Job schema
│   │   └── Application.js         ← MongoDB Application schema
│   ├── routes/
│   │   ├── auth.js                 ← /api/auth/*
│   │   ├── resume.js               ← /api/resume/*
│   │   ├── jobs.js                 ← /api/jobs/*
│   │   └── applications.js        ← /api/applications/*
│   ├── utils/
│   │   ├── resumeParser.js         ← PDF/DOCX skill extraction
│   │   └── recommendation.js      ← Skill match algorithm
│   ├── uploads/                    ← Resume files stored here (auto-created)
│   ├── .env.example                ← Copy to .env and fill values
│   ├── package.json
│   └── server.js                   ← Main entry point
│
└── frontend/                       ← React.js app
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── Shared/
    │   │       └── Sidebar.js      ← Navigation sidebar
    │   ├── context/
    │   │   └── AuthContext.js      ← Global auth state
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── StudentDashboard.js
    │   │   ├── AdminDashboard.js
    │   │   ├── JobListPage.js
    │   │   ├── JobDetailPage.js
    │   │   ├── RecommendationsPage.js
    │   │   ├── MyApplicationsPage.js
    │   │   ├── ProfilePage.js
    │   │   ├── AdminJobsPage.js
    │   │   └── AdminApplicantsPage.js
    │   ├── utils/
    │   │   ├── api.js              ← All API calls (axios)
    │   │   └── matchHelper.js      ← Client-side match %
    │   ├── App.js                  ← Routes
    │   ├── index.js                ← Entry point
    │   └── index.css               ← Global styles
    └── package.json
```

---

## 🛠 PREREQUISITES — Install These First

Before running the project, make sure you have:

1. **Node.js** (v16 or higher)
   - Download: https://nodejs.org/
   - Check: `node --version`

2. **MongoDB** (local) OR MongoDB Atlas (cloud - free)
   - Local: https://www.mongodb.com/try/download/community
   - Cloud (easier): https://www.mongodb.com/cloud/atlas (free tier)
   - Check local: `mongod --version`

3. **npm** (comes with Node.js)
   - Check: `npm --version`

---

## 🚀 STEP-BY-STEP SETUP

### STEP 1: Set Up the Backend

```bash
# Open terminal and go to backend folder
cd internship-job-system/backend

# Install all required packages
npm install

# Create your .env file (copy from example)
cp .env.example .env
```

Now open `.env` file and fill in your values:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/internship_job_db
JWT_SECRET=mySecretKey123ChangeThis
JWT_EXPIRE=7d
```

> 💡 If using MongoDB Atlas (cloud), your MONGO_URI looks like:
> `mongodb+srv://username:password@cluster.mongodb.net/internship_job_db`

```bash
# Start the backend server
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 Server running on port 5000
```

---

### STEP 2: Set Up the Frontend

```bash
# Open a NEW terminal tab/window
cd internship-job-system/frontend

# Install React packages
npm install

# Start React development server
npm start
```

The browser should open at `http://localhost:3000`

---

### STEP 3: Create Your First Admin Account

Open a tool like **Postman** or use **curl** in terminal:

```bash
curl -X POST http://localhost:5000/api/auth/create-admin \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@demo.com",
    "password": "admin123",
    "adminSecret": "ADMIN_SECRET_2024"
  }'
```

Or use the Register page (role will be student) — then manually change role in MongoDB:
```
# In MongoDB Compass or mongo shell:
db.users.updateOne({email: "admin@demo.com"}, {$set: {role: "admin"}})
```

---

### STEP 4: Register a Student and Test

1. Go to `http://localhost:3000/register`
2. Create a student account
3. Login and upload your resume (PDF/DOCX)
4. See skills auto-extracted!
5. Go to Recommendations to see matched jobs

---

## 🔌 COMPLETE API REFERENCE

### Authentication APIs
| Method | URL | Description | Auth Required |
|--------|-----|-------------|---------------|
| POST | `/api/auth/register` | Register new student | ❌ |
| POST | `/api/auth/login` | Login (returns JWT token) | ❌ |
| GET | `/api/auth/me` | Get current user data | ✅ |
| PUT | `/api/auth/profile` | Update profile | ✅ |
| PUT | `/api/auth/mark-notifications-read` | Mark all notifs read | ✅ |
| POST | `/api/auth/create-admin` | Create admin (setup only) | ❌ |

### Resume APIs
| Method | URL | Description | Auth Required |
|--------|-----|-------------|---------------|
| POST | `/api/resume/upload` | Upload PDF/DOCX resume | ✅ Student |
| PUT | `/api/resume/skills` | Manually update skills | ✅ Student |

### Jobs APIs
| Method | URL | Description | Auth Required |
|--------|-----|-------------|---------------|
| GET | `/api/jobs` | Get all jobs (with filters) | ❌ |
| GET | `/api/jobs/:id` | Get single job | ❌ |
| GET | `/api/jobs/student/recommendations` | Get recommended jobs | ✅ Student |
| GET | `/api/jobs/admin/all` | Get all jobs (admin view) | ✅ Admin |
| POST | `/api/jobs` | Create new job | ✅ Admin |
| PUT | `/api/jobs/:id` | Update job | ✅ Admin |
| DELETE | `/api/jobs/:id` | Delete job | ✅ Admin |

### Application APIs
| Method | URL | Description | Auth Required |
|--------|-----|-------------|---------------|
| POST | `/api/applications/apply/:jobId` | Apply for a job | ✅ Student |
| GET | `/api/applications/my-applications` | View my applications | ✅ Student |
| GET | `/api/applications/job/:jobId` | View all applicants for job | ✅ Admin |
| PUT | `/api/applications/:id/status` | Update application status | ✅ Admin |
| GET | `/api/applications/admin/all` | View all applications | ✅ Admin |
| POST | `/api/applications/notify/:studentId` | Send notification | ✅ Admin |

---

## 🗄️ MONGODB COLLECTIONS (Database Design)

### Users Collection
```json
{
  "_id": "ObjectId",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "hashed_password",
  "role": "student",
  "skills": ["React", "JavaScript", "Node.js"],
  "resumePath": "uploads/resumes/64abc_resume.pdf",
  "profile": {
    "phone": "+91 9876543210",
    "college": "IIT Bombay",
    "degree": "B.Tech CSE",
    "graduationYear": 2025,
    "cgpa": 8.5
  },
  "notifications": [
    {
      "message": "You've been selected for...",
      "isRead": false,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### Jobs Collection
```json
{
  "_id": "ObjectId",
  "title": "Frontend Developer Intern",
  "company": "Google",
  "description": "Work on React-based projects...",
  "requiredSkills": ["React", "JavaScript", "CSS", "Git"],
  "type": "internship",
  "location": "Bangalore",
  "duration": "3 months",
  "stipend": "₹25,000/month",
  "deadline": "2024-03-01T00:00:00Z",
  "openings": 5,
  "isActive": true,
  "postedBy": "ObjectId (Admin user)",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### Applications Collection
```json
{
  "_id": "ObjectId",
  "student": "ObjectId (User)",
  "job": "ObjectId (Job)",
  "status": "applied",
  "coverLetter": "I am very interested...",
  "matchPercentage": 75,
  "adminNotes": "Strong candidate",
  "createdAt": "2024-01-15T00:00:00Z"
}
```

---

## 🧠 HOW THE RECOMMENDATION ALGORITHM WORKS

```
Example:
  Job requires: ["React", "Node.js", "MongoDB", "JavaScript"]  ← 4 skills
  Student has:  ["React", "JavaScript", "Python", "HTML"]

  Step 1: Compare each required skill with student skills
    - React      → Student HAS React      ✅ match
    - Node.js    → Student doesn't have   ❌ miss
    - MongoDB    → Student doesn't have   ❌ miss
    - JavaScript → Student HAS JavaScript ✅ match

  Step 2: Calculate percentage
    matched = 2, total required = 4
    percentage = (2/4) × 100 = 50%

  Step 3: Label
    80%+ → "Excellent Match"
    60%+ → "Good Match"
    40%+ → "Fair Match"
    20%+ → "Partial Match"
    <20% → "Low Match"

  Step 4: Sort all jobs by percentage (highest first)
  Step 5: Display to student with matched ✅ and missing ❌ skills
```

---

## 📄 RESUME PARSING — HOW IT WORKS

```
Step 1: Student uploads PDF or DOCX file
Step 2: Server reads the file and extracts all text
        - For PDF: uses pdf-parse library
        - For DOCX: uses mammoth library
Step 3: The text is converted to lowercase
Step 4: We check for 150+ skill keywords in the text
        - Programming: javascript, python, java, c++...
        - Frontend: react, angular, vue, tailwind...
        - Backend: node.js, express, django, flask...
        - Database: mongodb, mysql, postgresql...
        - Tools: git, docker, aws, jira...
Step 5: All found skills are saved to the user's profile
Step 6: Used for job matching

Example resume text: "...proficient in React.js and Node.js,
worked with MongoDB and deployed on AWS..."
→ Extracted skills: ["React", "Node.js", "MongoDB", "AWS"]
```

---

## 🔧 TROUBLESHOOTING

**"MongoDB connection failed"**
- Make sure MongoDB is running: `sudo service mongod start` (Linux) or start MongoDB Compass
- Check your MONGO_URI in .env file

**"Module not found" errors**
- Run `npm install` in both backend and frontend folders

**"CORS error" in browser**
- Make sure backend is running on port 5000
- Check that frontend's proxy is set to `http://localhost:5000` in package.json

**Resume upload not working**
- Check that `uploads/resumes` folder exists in backend
- Make sure file is PDF or DOCX and under 5MB

**Skills not being extracted**
- The resume text must contain skill keywords (e.g., "React", "Python")
- Try a text-based PDF, not a scanned image PDF

---

## 🚀 DEPLOYMENT (Going Live)

### Backend → Railway or Render (free)
1. Push backend to GitHub
2. Connect to Railway/Render
3. Set environment variables (MONGO_URI, JWT_SECRET)

### Frontend → Vercel or Netlify (free)
1. Push frontend to GitHub
2. Connect to Vercel
3. Set `REACT_APP_API_URL` to your deployed backend URL

### Database → MongoDB Atlas (free 512MB)
1. Create account at mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string → use as MONGO_URI

---

## 📦 KEY PACKAGES EXPLAINED

### Backend
- **express**: Web framework — handles routes and HTTP requests
- **mongoose**: Makes working with MongoDB easy (schemas, queries)
- **bcryptjs**: Hashes passwords so they're never stored as plain text
- **jsonwebtoken**: Creates/verifies JWT tokens for authentication
- **multer**: Handles file uploads (resume files)
- **pdf-parse**: Extracts text from PDF files
- **mammoth**: Extracts text from DOCX files
- **dotenv**: Loads .env file variables

### Frontend
- **react-router-dom**: Handles page navigation without refreshing
- **axios**: Makes HTTP requests to the backend API
- **react-toastify**: Shows toast notifications (success/error messages)
- **react-icons**: Icon library

---

## ✅ FEATURES CHECKLIST

### Student Module
- [x] Register and login with JWT
- [x] Upload resume (PDF/DOCX)
- [x] Auto skill extraction from resume
- [x] Manually add/remove skills
- [x] View recommended jobs (sorted by match %)
- [x] Browse all jobs with search + filter
- [x] View job details with personal match score
- [x] Apply with optional cover letter
- [x] Track application status
- [x] Receive notifications from admin
- [x] Edit personal profile

### Admin Module
- [x] Admin login
- [x] Dashboard with stats overview
- [x] Post new job/internship
- [x] Edit/delete job postings
- [x] View all applicants per job
- [x] Update application status (Applied → Under Review → Selected/Rejected)
- [x] Send custom notifications to students
- [x] View student skills and resume

---

Happy coding! 🚀
