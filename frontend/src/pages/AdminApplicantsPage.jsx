import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Shared/Sidebar.jsx';
import { getJobApplicants, updateApplicationStatus, sendNotification } from '../utils/api.js';
import { toast } from 'react-toastify';

const STATUS = ['applied','under-review','selected','rejected'];
const SC = { applied:'#dbeafe:#1e40af', 'under-review':'#fef3c7:#92400e', selected:'#d1fae5:#065f46', rejected:'#fee2e2:#991b1b' };

export default function AdminApplicantsPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [notif, setNotif] = useState(null);
  const [msg, setMsg] = useState('');
  const [jobTitle, setJobTitle] = useState('');

  useEffect(() => {
    getJobApplicants(jobId).then(r => {
      setApps(r.data.applications||[]);
      if (r.data.applications?.[0]?.job) setJobTitle(r.data.applications[0].job.title);
    }).finally(()=>setLoading(false));
  },[jobId]);

  const changeStatus = async (id, status) => {
    setUpdating(id);
    try { await updateApplicationStatus(id, {status}); setApps(a=>a.map(x=>x._id===id?{...x,status}:x)); toast.success('Status updated!'); }
    catch { toast.error('Failed.'); } finally { setUpdating(null); }
  };

  const sendNotif = async () => {
    if (!msg.trim()) { toast.error('Enter a message.'); return; }
    try { await sendNotification(notif.sid, msg); toast.success('Sent!'); setNotif(null); setMsg(''); }
    catch { toast.error('Failed.'); }
  };

  return (
    <div style={{ display:'flex',minHeight:'100vh' }}>
      <Sidebar />
      <main style={{ marginLeft:240,flex:1,padding:24,background:'#f8fafc' }}>
        <button onClick={()=>navigate('/admin/jobs')} style={{ padding:'6px 14px',background:'#f1f5f9',border:'none',borderRadius:6,cursor:'pointer',marginBottom:20 }}>← Back to Jobs</button>
        <div style={{ marginBottom:20 }}>
          <h1 style={{ fontSize:'1.5rem',fontWeight:700 }}>👥 Applicants{jobTitle?` — ${jobTitle}`:''}</h1>
          <p style={{ color:'#64748b',marginTop:4 }}>{apps.length} applications</p>
        </div>

        <div style={{ display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginBottom:20 }}>
          {STATUS.map(s=>(
            <div key={s} style={{ background:'white',borderRadius:10,padding:'14px 18px',border:'1px solid #e2e8f0' }}>
              <div style={{ fontSize:'1.6rem',fontWeight:700 }}>{apps.filter(a=>a.status===s).length}</div>
              <div style={{ color:'#64748b',fontSize:'0.8rem',textTransform:'capitalize',marginTop:2 }}>{s.replace('-',' ')}</div>
            </div>
          ))}
        </div>

        {loading ? <div style={{ textAlign:'center',padding:60,color:'#64748b' }}>Loading...</div> :
          apps.length===0 ? <div style={{ textAlign:'center',padding:60,color:'#64748b' }}><div style={{ fontSize:'3rem',marginBottom:12 }}>👥</div><div>No applications yet.</div></div> :
          <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
            {apps.map(app=>{
              const [bg,clr]=(SC[app.status]||'#f1f5f9:#64748b').split(':');
              return (
                <div key={app._id} style={{ background:'white',borderRadius:12,border:'1px solid #e2e8f0',padding:20 }}>
                  <div style={{ display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:12 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600,fontSize:'1rem' }}>{app.student?.name}</div>
                      <div style={{ color:'#64748b',fontSize:'0.85rem' }}>{app.student?.email}</div>
                      <div style={{ display:'flex',gap:8,alignItems:'center',marginTop:6 }}>
                        <span style={{ background:'#ede9fe',color:'#5b21b6',padding:'2px 8px',borderRadius:999,fontSize:'0.75rem' }}>🎯 {app.matchPercentage}%</span>
                        <span style={{ color:'#94a3b8',fontSize:'0.78rem' }}>Applied {new Date(app.createdAt).toLocaleDateString()}</span>
                      </div>
                      {app.student?.skills?.length>0 && (
                        <div style={{ display:'flex',flexWrap:'wrap',gap:4,marginTop:8 }}>
                          {app.student.skills.slice(0,6).map(s=><span key={s} style={{ background:'#e0e7ff',color:'#3730a3',padding:'2px 6px',borderRadius:999,fontSize:'0.72rem' }}>{s}</span>)}
                          {app.student.skills.length>6 && <span style={{ color:'#94a3b8',fontSize:'0.75rem' }}>+{app.student.skills.length-6} more</span>}
                        </div>
                      )}
                      {app.coverLetter && (
                        <div style={{ marginTop:8,padding:'8px 10px',background:'#f8fafc',borderRadius:6,fontSize:'0.82rem',color:'#475569' }}>
                          💬 "{app.coverLetter.slice(0,120)}{app.coverLetter.length>120?'...':''}"
                        </div>
                      )}
                    </div>
                    <div style={{ display:'flex',flexDirection:'column',gap:8,alignItems:'flex-end',minWidth:175 }}>
                      <span style={{ background:bg,color:clr,padding:'3px 10px',borderRadius:999,fontSize:'0.8rem',fontWeight:500,marginBottom:2 }}>{app.status.replace('-',' ')}</span>
                      <select value={app.status} disabled={updating===app._id} onChange={e=>changeStatus(app._id,e.target.value)}
                        style={{ padding:'7px 10px',border:'1px solid #e2e8f0',borderRadius:6,fontSize:'0.85rem',outline:'none',background:'white',width:'100%',cursor:'pointer' }}>
                        {STATUS.map(s=><option key={s} value={s}>{s.replace('-',' ')}</option>)}
                      </select>
                      <button onClick={()=>setNotif({sid:app.student._id,name:app.student.name})}
                        style={{ width:'100%',padding:'6px 10px',background:'transparent',border:'1px solid #4f46e5',color:'#4f46e5',borderRadius:6,cursor:'pointer',fontSize:'0.82rem' }}>
                        🔔 Notify
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        }

        {notif && (
          <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000,padding:20 }} onClick={()=>setNotif(null)}>
            <div style={{ background:'white',borderRadius:12,padding:24,width:'100%',maxWidth:440 }} onClick={e=>e.stopPropagation()}>
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14 }}>
                <strong>🔔 Notify {notif.name}</strong>
                <button onClick={()=>setNotif(null)} style={{ background:'none',border:'none',fontSize:'1.3rem',cursor:'pointer',color:'#64748b' }}>×</button>
              </div>
              <textarea value={msg} onChange={e=>setMsg(e.target.value)} rows={4} placeholder="Type your message..."
                style={{ width:'100%',padding:'9px 12px',border:'1px solid #e2e8f0',borderRadius:8,fontSize:'0.9rem',outline:'none',resize:'vertical',boxSizing:'border-box',marginBottom:12 }} />
              <div style={{ display:'flex',gap:8 }}>
                <button onClick={sendNotif} style={{ padding:'8px 18px',background:'#4f46e5',color:'white',border:'none',borderRadius:8,cursor:'pointer',fontWeight:600 }}>Send</button>
                <button onClick={()=>setNotif(null)} style={{ padding:'8px 18px',background:'#f1f5f9',border:'none',borderRadius:8,cursor:'pointer' }}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
