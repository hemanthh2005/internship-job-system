import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { toast } from 'react-toastify'

export default function Login({ role = 'student' }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await login(email, password, role)
      toast.success(`Welcome back, ${data.user.name}!`)
      navigate(data.user.role === 'admin' ? '/admin/dashboard' : '/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.')
    } finally { setLoading(false) }
  }

  const isAdmin = role === 'admin'
  const s = { page:{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,#e0e7ff,#f0f9ff)',padding:20}, card:{background:'white',borderRadius:16,padding:40,width:'100%',maxWidth:420,boxShadow:'0 10px 40px rgba(0,0,0,0.12)'}, inp:{width:'100%',padding:'10px 12px',border:'1px solid #e2e8f0',borderRadius:8,fontSize:'0.92rem',outline:'none',boxSizing:'border-box'}, btn:{width:'100%',padding:12,background:'#4f46e5',color:'white',border:'none',borderRadius:8,fontSize:'1rem',fontWeight:600,cursor:'pointer',marginTop:8} }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontSize:'3rem' }}>{isAdmin ? '🛡️' : '🎓'}</div>
          <h1 style={{ fontSize:'1.6rem', fontWeight:700, marginTop:8 }}>{isAdmin ? 'Admin Login' : 'Student Login'}</h1>
          <p style={{ color:'#64748b', marginTop:4 }}>
            {isAdmin ? 'Login to access the admin panel' : 'Login to your InternHub student account'}
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:16 }}>
            <label style={{ display:'block', fontSize:'0.88rem', fontWeight:500, marginBottom:6 }}>Email</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required style={s.inp} />
          </div>
          <div style={{ marginBottom:16 }}>
            <label style={{ display:'block', fontSize:'0.88rem', fontWeight:500, marginBottom:6 }}>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required style={s.inp} />
          </div>
          <button type="submit" disabled={loading} style={{ ...s.btn, background:loading?'#a5b4fc':'#4f46e5' }}>
            {loading ? 'Logging in...' : '🔐 Login'}
          </button>
        </form>
        <div style={{ textAlign:'center', marginTop:20, fontSize:'0.88rem', color:'#64748b' }}>
          {isAdmin ? (
            <>Student account? <Link to="/login/student">Student login</Link></>
          ) : (
            <>No account? <Link to="/register">Register here</Link></>
          )}
        </div>
        <div style={{ textAlign:'center', marginTop:8, fontSize:'0.86rem' }}>
          <Link to={isAdmin ? '/login/student' : '/login/admin'}>
            {isAdmin ? 'Go to Student login' : 'Go to Admin login'}
          </Link>
        </div>
      </div>
    </div>
  )
}
