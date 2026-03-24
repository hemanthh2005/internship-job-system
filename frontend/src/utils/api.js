import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API = axios.create({ baseURL: API_BASE_URL })

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login/student'
    }
    return Promise.reject(err)
  }
)

export const loginUser      = d => API.post('/auth/login', d)
export const registerUser   = d => API.post('/auth/register', d)
export const getMe          = () => API.get('/auth/me')
export const updateProfile  = d => API.put('/auth/profile', d)
export const markNotifsRead = () => API.put('/auth/mark-notifications-read')

export const uploadResume   = fd => API.post('/resume/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateSkills   = skills => API.put('/resume/skills', { skills })

export const getAllJobs         = params => API.get('/jobs', { params })
export const getJobById         = id => API.get(`/jobs/${id}`)
export const getRecommendations = () => API.get('/jobs/student/recommendations')
export const adminGetAllJobs    = () => API.get('/jobs/admin/all')
export const createJob          = d => API.post('/jobs', d)
export const updateJob          = (id, d) => API.put(`/jobs/${id}`, d)
export const deleteJob          = id => API.delete(`/jobs/${id}`)

export const applyForJob             = (jobId, d) => API.post(`/applications/apply/${jobId}`, d)
export const getMyApplications       = () => API.get('/applications/my-applications')
export const getJobApplicants        = jobId => API.get(`/applications/job/${jobId}`)
export const updateApplicationStatus = (id, d) => API.put(`/applications/${id}/status`, d)
export const getAllApplications       = params => API.get('/applications/admin/all', { params })
export const sendNotification        = (sid, message) => API.post(`/applications/notify/${sid}`, { message })

export default API
