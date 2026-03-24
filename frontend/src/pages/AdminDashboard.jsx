import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Shared/Sidebar.jsx';
import { adminGetAllJobs, getAllApplications } from '../utils/api.js';

const SC = { applied:'#dbeafe:#1e40af', 'under-review':'#fef3c7:#92400e', selected:'#d1fae5:#065f46', rejected:'#fee2e2:#991b1b' };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ jobs:0,apps:0,selected:0,pending:0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminGetAllJobs(), getAllApplications()])
      .then(([jr, ar]) => {
        const apps = ar.data.applications || [];
        setStats({ jobs:jr.data.jobs.length, apps:apps.length, selected:apps.filter(a=>a.status==='selected').length, pending:apps.filter(a=>['applied','under-review'].includes(a.status)).length });
        setRecent(apps.slice(0,6));
      }).finally(() => setLoading(false));
  }, []);

  const card = { background:'white',borderRadius:12,border:'1px solid #e2e8f0',padding:20,boxShadow:'0 1px 3px rgba(0,0,0,0.07)' };

  return (
    <div style={{ display:'flex',minHeight:'100vh' }}>
      <Sidebar />
      <main style={{ marginLeft:240,flex:1,padding:24,background:'#f8fafc' }}>
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24,flexWrap:'wrap',gap:12 }}>
          <div>
            <h1 style={{ fontSize:'1.5rem',fontWeight:700 }}>🛡 Admin Dashboard</h1>
            <p style={{ color:'#64748b',marginTop:4 }}>Manage jobs and track applications</p>
          </div>
          <button onClick={() => navigate('/admin/jobs')}
            style={{ padding:'9px 18px',background:'#4f46e5',color:'white',border:'none',borderRadius:8,cursor:'pointer',fontWeight:600 }}>+ Post New Job</button>
        </div>

        <div style={{ display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24 }}>
          {[['💼',stats.jobs,'Job Postings'],['📋',stats.apps,'Total Applications'],['⏳',stats.pending,'Pending Review'],['🎉',stats.selected,'Students Selected']].map(([icon,val,label],i) => (
            <div key={i} style={{ ...card,cursor:'pointer' }} onClick={() => i===0 && navigate('/admin/jobs')}>
              <div style={{ fontSize:'1.8rem',marginBottom:6 }}>{icon}</div>
              <div style={{ fontSize:'2rem',fontWeight:700 }}>{val}</div>
              <div style={{ color:'#64748b',fontSize:'0.82rem',marginTop:2 }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ fontWeight:600,marginBottom:12,fontSize:'1rem' }}>Recent Applications</div>
        {loading ? <div style={{ textAlign:'center',padding:40,color:'#64748b' }}>Loading...</div> :
          <div style={{ background:'white',borderRadius:12,border:'1px solid #e2e8f0',overflow:'hidden' }}>
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%',borderCollapse:'collapse' }}>
                <thead>
                  <tr style={{ background:'#f8fafc' }}>
                    {['Student','Job','Company','Match %','Status','Date','Action'].map(h => (
                      <th key={h} style={{ padding:'10px 14px',textAlign:'left',fontSize:'0.75rem',fontWeight:600,textTransform:'uppercase',color:'#64748b',borderBottom:'1px solid #e2e8f0' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign:'center',padding:40,color:'#64748b' }}>No applications yet</td></tr>
                  ) : recent.map(app => {
                    const [bg,clr] = (SC[app.status]||'#f1f5f9:#64748b').split(':');
                    return (
                      <tr key={app._id} style={{ borderBottom:'1px solid #f1f5f9' }}>
                        <td style={{ padding:'12px 14px' }}>
                          <div style={{ fontWeight:500,fontSize:'0.88rem' }}>{app.student?.name}</div>
                          <div style={{ color:'#94a3b8',fontSize:'0.78rem' }}>{app.student?.email}</div>
                        </td>
                        <td style={{ padding:'12px 14px',fontSize:'0.88rem' }}>{app.job?.title}</td>
                        <td style={{ padding:'12px 14px',fontSize:'0.88rem' }}>{app.job?.company}</td>
                        <td style={{ padding:'12px 14px' }}><span style={{ background:'#ede9fe',color:'#5b21b6',padding:'2px 8px',borderRadius:999,fontSize:'0.75rem' }}>{app.matchPercentage}%</span></td>
                        <td style={{ padding:'12px 14px' }}><span style={{ background:bg,color:clr,padding:'2px 8px',borderRadius:999,fontSize:'0.75rem',fontWeight:500 }}>{app.status}</span></td>
                        <td style={{ padding:'12px 14px',color:'#94a3b8',fontSize:'0.82rem' }}>{new Date(app.createdAt).toLocaleDateString()}</td>
                        <td style={{ padding:'12px 14px' }}>
                          <button onClick={() => navigate(`/admin/applicants/${app.job?._id}`)}
                            style={{ padding:'5px 10px',background:'#f1f5f9',border:'none',borderRadius:6,cursor:'pointer',fontSize:'0.8rem' }}>View</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        }
      </main>
    </div>
  );
}
