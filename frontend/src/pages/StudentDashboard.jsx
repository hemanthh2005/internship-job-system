import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Shared/Sidebar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getMyApplications, getRecommendations, markNotifsRead } from '../utils/api.js'

const C = { background:'white', borderRadius:12, border:'1px solid #e2e8f0', padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.07)' }

export default function StudentDashboard() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ total:0, pending:0, selected:0 })
  const [topJobs, setTopJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getMyApplications(), getRecommendations()])
      .then(([a, r]) => {
        const apps = a.data.applications || []
        setStats({ total:apps.length, pending:apps.filter(x=>['applied','under-review'].includes(x.status)).length, selected:apps.filter(x=>x.status==='selected').length })
        setTopJobs((r.data.jobs||[]).slice(0,3))
      }).catch(console.error).finally(()=>setLoading(false))
  }, [])

  const unread = user?.notifications?.filter(n=>!n.isRead)||[]
  const notifs = [...(user?.notifications||[])].reverse().slice(0,5)

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar />
      <main style={{ marginLeft:240, flex:1, padding:24, background:'#f8fafc' }}>
        <div style={{ marginBottom:24 }}>
          <h1 style={{ fontSize:'1.5rem', fontWeight:700 }}>👋 Hello, {user?.name?.split(' ')[0]}!</h1>
          <p style={{ color:'#64748b', marginTop:4 }}>Here's your activity overview</p>
        </div>

        {!user?.skills?.length && (
          <div style={{ background:'#fef3c7', border:'1px solid #fcd34d', borderRadius:8, padding:'12px 16px', marginBottom:20, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span>⚠️ Upload your resume to get personalized job recommendations!</span>
            <button onClick={()=>navigate('/profile')} style={{ padding:'6px 14px', background:'#4f46e5', color:'white', border:'none', borderRadius:6, cursor:'pointer', fontSize:'0.85rem' }}>Upload Resume →</button>
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
          {[['📋',stats.total,'Total Applications'],['⏳',stats.pending,'Pending Review'],['🎉',stats.selected,'Selected'],['🎯',user?.skills?.length||0,'Skills on Profile']].map(([icon,val,label],i)=>(
            <div key={i} style={C}>
              <div style={{ fontSize:'1.8rem', marginBottom:6 }}>{icon}</div>
              <div style={{ fontSize:'2rem', fontWeight:700 }}>{val}</div>
              <div style={{ color:'#64748b', fontSize:'0.82rem', marginTop:2 }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <div style={C}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <strong>⭐ Top Matches</strong>
              <button onClick={()=>navigate('/recommendations')} style={{ padding:'4px 10px', background:'transparent', border:'1px solid #4f46e5', color:'#4f46e5', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>View All</button>
            </div>
            {loading ? <div style={{ color:'#64748b' }}>Loading...</div> :
              topJobs.length===0 ? <div style={{ color:'#64748b', textAlign:'center', padding:20 }}>Upload resume to see recommendations</div> :
              topJobs.map(job=>(
                <div key={job._id} onClick={()=>navigate(`/jobs/${job._id}`)}
                  style={{ padding:'10px 12px', borderRadius:8, border:'1px solid #e2e8f0', marginBottom:8, cursor:'pointer', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{job.title}</div>
                    <div style={{ color:'#64748b', fontSize:'0.8rem' }}>{job.company}</div>
                  </div>
                  <span style={{ background:'#d1fae5', color:'#065f46', padding:'2px 8px', borderRadius:999, fontSize:'0.75rem', fontWeight:500 }}>{job.matchPercentage}%</span>
                </div>
              ))
            }
          </div>

          <div style={C}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <strong>🔔 Notifications {unread.length>0 && <span style={{ background:'#dbeafe', color:'#1e40af', padding:'1px 7px', borderRadius:999, fontSize:'0.72rem', marginLeft:6 }}>{unread.length} new</span>}</strong>
              {unread.length>0 && <button onClick={async()=>{await markNotifsRead();refreshUser()}} style={{ padding:'4px 10px', background:'#f1f5f9', border:'none', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>Mark read</button>}
            </div>
            {notifs.length===0 ? <div style={{ color:'#64748b', textAlign:'center', padding:20 }}>No notifications yet</div> :
              notifs.map((n,i)=>(
                <div key={i} style={{ padding:'9px 12px', borderRadius:6, marginBottom:6, fontSize:'0.85rem', background:n.isRead?'#f8fafc':'#eff6ff', borderLeft:n.isRead?'none':'3px solid #4f46e5' }}>
                  {n.message}
                  <div style={{ color:'#94a3b8', fontSize:'0.75rem', marginTop:2 }}>{new Date(n.createdAt).toLocaleDateString()}</div>
                </div>
              ))
            }
          </div>
        </div>
      </main>
    </div>
  )
}
