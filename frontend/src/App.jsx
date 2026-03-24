import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'

import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import StudentDashboard from './pages/StudentDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import JobListPage from './pages/JobListPage.jsx'
import JobDetailPage from './pages/JobDetailPage.jsx'
import MyApplicationsPage from './pages/MyApplicationsPage.jsx'
import RecommendationsPage from './pages/RecommendationsPage.jsx'
import AdminJobsPage from './pages/AdminJobsPage.jsx'
import AdminApplicantsPage from './pages/AdminApplicantsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

const Spinner = () => (
  <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100vh' }}>
    <div style={{ width:40, height:40, border:'4px solid #e2e8f0', borderTopColor:'#4f46e5', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
)

function Guard({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login/student" replace />
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />
  return children
}

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to={user ? (user.role==='admin' ? '/admin/dashboard' : '/dashboard') : '/login/student'} replace />} />
        <Route path="/login" element={<Navigate to="/login/student" replace />} />
        <Route path="/login/student" element={user ? <Navigate to={user.role==='admin' ? '/admin/dashboard' : '/dashboard'} replace /> : <Login role="student" />} />
        <Route path="/login/admin" element={user ? <Navigate to={user.role==='admin' ? '/admin/dashboard' : '/dashboard'} replace /> : <Login role="admin" />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />

        <Route path="/dashboard"       element={<Guard role="student"><StudentDashboard /></Guard>} />
        <Route path="/jobs"            element={<Guard role="student"><JobListPage /></Guard>} />
        <Route path="/jobs/:id"        element={<Guard role="student"><JobDetailPage /></Guard>} />
        <Route path="/my-applications" element={<Guard role="student"><MyApplicationsPage /></Guard>} />
        <Route path="/recommendations" element={<Guard role="student"><RecommendationsPage /></Guard>} />
        <Route path="/profile"         element={<Guard><ProfilePage /></Guard>} />

        <Route path="/admin/dashboard"         element={<Guard role="admin"><AdminDashboard /></Guard>} />
        <Route path="/admin/jobs"              element={<Guard role="admin"><AdminJobsPage /></Guard>} />
        <Route path="/admin/applicants/:jobId" element={<Guard role="admin"><AdminApplicantsPage /></Guard>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}
