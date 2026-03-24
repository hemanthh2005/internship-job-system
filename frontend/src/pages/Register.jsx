import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { toast } from 'react-toastify'

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'' })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()
  const set = f => e => setForm(p => ({...p,[f]:e.target.value}))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { toast.error('Passwords do not match!'); return }
    if (form.password.length < 6) { toast.error('Password min 6 characters.'); return }
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      toast.success('Account created!')
      navigate('/dashboard')
    } catch (err) { toast.error(err.response?.data?.message || 'Registration failed.') }
    finally { setLoading(false) }
  }

  const inp = {width:'100%',padding:'10px 12px',border:'1px solid #e2e8f0',borderRadius:8,fontSize:'0.92rem',outline:'none',boxSizing:'border-box'}

  return (
    <div style={{ minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,#e0e7ff,#f0f9ff)',padding:20 }}>
      <div style={{ background:'white',borderRadius:16,padding:40,width:'100%',maxWidth:440,boxShadow:'0 10px 40px rgba(0,0,0,0.12)' }}>
        <div style={{ textAlign:'center',marginBottom:28 }}>
          <div style={{ fontSize:'3rem' }}>🎓</div>
          <h1 style={{ fontSize:'1.6rem',fontWeight:700,marginTop:8 }}>Create Account</h1>
          <p style={{ color:'#64748b',marginTop:4 }}>Join InternHub as a student</p>
        </div>
        <form onSubmit={handleSubmit}>
          {[['Full Name','name','text','John Doe'],['Email','email','email','you@example.com'],['Password','password','password','Min 6 characters'],['Confirm Password','confirm','password','Re-enter password']].map(([label,field,type,ph])=>(
            <div key={field} style={{ marginBottom:14 }}>
              <label style={{ display:'block',fontSize:'0.88rem',fontWeight:500,marginBottom:5 }}>{label}</label>
              <input type={type} value={form[field]} onChange={set(field)} placeholder={ph} required style={inp} />
            </div>
          ))}
          <button type="submit" disabled={loading} style={{ width:'100%',padding:12,background:loading?'#a5b4fc':'#4f46e5',color:'white',border:'none',borderRadius:8,fontSize:'1rem',fontWeight:600,cursor:'pointer',marginTop:4 }}>
            {loading ? 'Creating...' : '🚀 Create Account'}
          </button>
        </form>
        <div style={{ textAlign:'center',marginTop:20,fontSize:'0.88rem',color:'#64748b' }}>
          Already have an account? <Link to="/login/student">Login here</Link>
        </div>
      </div>
    </div>
  )
}
