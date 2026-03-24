import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { toast } from 'react-toastify'

const studentLinks = [
  { path: '/dashboard',       icon: '🏠', label: 'Dashboard' },
  { path: '/recommendations', icon: '⭐', label: 'Recommendations' },
  { path: '/jobs',            icon: '💼', label: 'Browse Jobs' },
  { path: '/my-applications', icon: '📋', label: 'My Applications' },
  { path: '/profile',         icon: '👤', label: 'Profile & Resume' },
]
const adminLinks = [
  { path: '/admin/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/admin/jobs',      icon: '💼', label: 'Manage Jobs' },
  { path: '/profile',         icon: '👤', label: 'Profile' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const links = user?.role === 'admin' ? adminLinks : studentLinks
  const unread = user?.notifications?.filter(n => !n.isRead).length || 0

  return (
    <div style={{ width:240, background:'#1e293b', color:'white', position:'fixed', top:0, left:0, height:'100vh', display:'flex', flexDirection:'column', zIndex:100 }}>
      <div style={{ padding:'20px 20px 16px', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ fontWeight:700, fontSize:'1.1rem' }}>🎓 <span style={{ color:'#818cf8' }}>InternHub</span></div>
        <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.4)', marginTop:4 }}>{user?.role === 'admin' ? 'Admin Panel' : 'Student Portal'}</div>
      </div>

      <nav style={{ flex:1, padding:'10px 0', overflowY:'auto' }}>
        {links.map(link => {
          const active = pathname === link.path
          return (
            <div key={link.path} onClick={() => navigate(link.path)}
              style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 20px', cursor:'pointer', fontSize:'0.9rem', color: active ? 'white' : 'rgba(255,255,255,0.65)', background: active ? 'rgba(255,255,255,0.08)' : 'transparent', borderLeft: active ? '3px solid #818cf8' : '3px solid transparent', transition:'all 0.15s' }}>
              <span>{link.icon}</span>
              {link.label}
              {link.label === 'My Applications' && unread > 0 && (
                <span style={{ marginLeft:'auto', background:'#818cf8', color:'white', borderRadius:999, fontSize:'0.68rem', padding:'1px 6px' }}>{unread}</span>
              )}
            </div>
          )
        })}
      </nav>

      <div style={{ padding:'14px 20px', borderTop:'1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.5)', marginBottom:8, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</div>
        <button onClick={() => {
          const loginPath = user?.role === 'admin' ? '/login/admin' : '/login/student'
          logout()
          toast.success('Logged out!')
          navigate(loginPath)
        }}
          style={{ width:'100%', padding:'7px', background:'rgba(255,255,255,0.08)', color:'white', border:'none', borderRadius:6, cursor:'pointer', fontSize:'0.85rem' }}>
          🚪 Logout
        </button>
      </div>
    </div>
  )
}
