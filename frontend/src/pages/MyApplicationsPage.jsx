import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Shared/Sidebar.jsx';
import { getMyApplications } from '../utils/api.js';

const STATUS = { applied: ['#dbeafe','#1e40af','📤'], 'under-review': ['#fef3c7','#92400e','🔍'], selected: ['#d1fae5','#065f46','🎉'], rejected: ['#fee2e2','#991b1b','❌'] };

export default function MyApplicationsPage() {
  const navigate = useNavigate();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { getMyApplications().then(r => setApps(r.data.applications || [])).finally(() => setLoading(false)); }, []);

  const filtered = filter === 'all' ? apps : apps.filter(a => a.status === filter);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: 24, background: '#f8fafc' }}>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>📋 My Applications</h1>
          <p style={{ color: '#64748b', marginTop: 4 }}>Track all your job applications</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
          {[['all','Total',apps.length],['applied','Applied',apps.filter(a=>a.status==='applied').length],['selected','Selected',apps.filter(a=>a.status==='selected').length],['rejected','Rejected',apps.filter(a=>a.status==='rejected').length]].map(([s,label,val]) => (
            <div key={s} onClick={() => setFilter(s)}
              style={{ background: 'white', borderRadius: 10, padding: '16px 20px', border: filter===s ? '2px solid #4f46e5' : '1px solid #e2e8f0', cursor: 'pointer' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{val}</div>
              <div style={{ color: '#64748b', fontSize: '0.82rem' }}>{label}</div>
            </div>
          ))}
        </div>

        {loading ? <div style={{ textAlign:'center',padding:60,color:'#64748b' }}>Loading...</div> :
          filtered.length === 0 ? (
            <div style={{ textAlign:'center',padding:60,color:'#64748b' }}>
              <div style={{ fontSize:'3rem',marginBottom:12 }}>📋</div>
              <div>No applications yet. <button onClick={() => navigate('/jobs')} style={{ padding:'6px 14px',background:'#4f46e5',color:'white',border:'none',borderRadius:6,cursor:'pointer',fontSize:'0.85rem' }}>Browse Jobs</button></div>
            </div>
          ) : (
            <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
              {filtered.map(app => {
                const [bg,clr,icon] = STATUS[app.status] || ['#f1f5f9','#64748b','📄'];
                return (
                  <div key={app._id} style={{ background:'white',borderRadius:12,border:'1px solid #e2e8f0',padding:'16px 20px' }}>
                    <div style={{ display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:10 }}>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:600,fontSize:'1rem' }}>{app.job?.title}</div>
                        <div style={{ color:'#64748b',fontSize:'0.85rem' }}>🏢 {app.job?.company} • 📍 {app.job?.location}</div>
                        <div style={{ display:'flex',gap:8,marginTop:8 }}>
                          <span style={{ background:'#dbeafe',color:'#1e40af',padding:'2px 8px',borderRadius:999,fontSize:'0.75rem' }}>{app.job?.type}</span>
                          {app.matchPercentage > 0 && <span style={{ background:'#ede9fe',color:'#5b21b6',padding:'2px 8px',borderRadius:999,fontSize:'0.75rem' }}>🎯 {app.matchPercentage}% match</span>}
                        </div>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <span style={{ background:bg,color:clr,padding:'3px 10px',borderRadius:999,fontSize:'0.8rem',fontWeight:500 }}>{icon} {app.status.replace('-',' ')}</span>
                        <div style={{ color:'#94a3b8',fontSize:'0.78rem',marginTop:4 }}>Applied {new Date(app.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    {app.status === 'selected' && (
                      <div style={{ marginTop:10,padding:'8px 12px',background:'#d1fae5',borderRadius:6,color:'#065f46',fontSize:'0.85rem' }}>
                        🎉 Congratulations! Check your notifications for next steps.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        }
      </main>
    </div>
  );
}
