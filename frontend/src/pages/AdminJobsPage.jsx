import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Shared/Sidebar.jsx';
import { adminGetAllJobs, createJob, updateJob, deleteJob } from '../utils/api.js';
import { toast } from 'react-toastify';

const empty = { title:'',company:'',description:'',requiredSkills:'',type:'internship',location:'Remote',duration:'',stipend:'',deadline:'',openings:1,isActive:true };
const inp = { width:'100%',padding:'8px 10px',border:'1px solid #e2e8f0',borderRadius:6,fontSize:'0.88rem',outline:'none',boxSizing:'border-box',background:'white' };

export default function AdminJobsPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editJob, setEditJob] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const fetch = () => adminGetAllJobs().then(r => setJobs(r.data.jobs||[])).finally(()=>setLoading(false));
  useEffect(() => { fetch(); }, []);

  const set = f => e => setForm(p => ({...p, [f]: e.target.type==='checkbox'?e.target.checked:e.target.value}));
  const openCreate = () => { setForm(empty); setEditJob(null); setModal(true); };
  const openEdit = j => { setEditJob(j); setForm({...j, requiredSkills:j.requiredSkills?.join(', ')||'', deadline:j.deadline?j.deadline.slice(0,10):''}); setModal(true); };

  const handleSave = async e => {
    e.preventDefault(); setSaving(true);
    try {
      editJob ? await updateJob(editJob._id, form) : await createJob(form);
      toast.success(editJob ? 'Job updated!' : 'Job posted!');
      setModal(false); fetch();
    } catch(err) { toast.error(err.response?.data?.message||'Error saving job.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try { await deleteJob(id); toast.success('Deleted.'); fetch(); }
    catch { toast.error('Failed.'); }
  };

  const overlay = { position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000,padding:20 };
  const mcard = { background:'white',borderRadius:12,padding:24,width:'100%',maxWidth:560,maxHeight:'90vh',overflowY:'auto' };

  return (
    <div style={{ display:'flex',minHeight:'100vh' }}>
      <Sidebar />
      <main style={{ marginLeft:240,flex:1,padding:24,background:'#f8fafc' }}>
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24,flexWrap:'wrap',gap:12 }}>
          <div>
            <h1 style={{ fontSize:'1.5rem',fontWeight:700 }}>💼 Manage Jobs</h1>
            <p style={{ color:'#64748b',marginTop:4 }}>Create and manage job postings</p>
          </div>
          <button onClick={openCreate} style={{ padding:'9px 18px',background:'#4f46e5',color:'white',border:'none',borderRadius:8,cursor:'pointer',fontWeight:600 }}>+ Post New Job</button>
        </div>

        {loading ? <div style={{ textAlign:'center',padding:60,color:'#64748b' }}>Loading...</div> :
          <div style={{ background:'white',borderRadius:12,border:'1px solid #e2e8f0',overflow:'hidden' }}>
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%',borderCollapse:'collapse' }}>
                <thead>
                  <tr style={{ background:'#f8fafc' }}>
                    {['Job Title','Company','Type','Applicants','Status','Actions'].map(h=>(
                      <th key={h} style={{ padding:'10px 14px',textAlign:'left',fontSize:'0.75rem',fontWeight:600,textTransform:'uppercase',color:'#64748b',borderBottom:'1px solid #e2e8f0' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {jobs.length===0 ? (
                    <tr><td colSpan={6} style={{ textAlign:'center',padding:40,color:'#64748b' }}>No jobs yet. Create your first posting!</td></tr>
                  ) : jobs.map(job => (
                    <tr key={job._id} style={{ borderBottom:'1px solid #f1f5f9' }}>
                      <td style={{ padding:'12px 14px' }}>
                        <div style={{ fontWeight:500,fontSize:'0.88rem' }}>{job.title}</div>
                        <div style={{ color:'#94a3b8',fontSize:'0.75rem' }}>{job.requiredSkills?.slice(0,3).join(', ')}</div>
                      </td>
                      <td style={{ padding:'12px 14px',fontSize:'0.88rem' }}>{job.company}</td>
                      <td style={{ padding:'12px 14px' }}><span style={{ background:'#dbeafe',color:'#1e40af',padding:'2px 8px',borderRadius:999,fontSize:'0.75rem' }}>{job.type}</span></td>
                      <td style={{ padding:'12px 14px' }}>
                        <button onClick={()=>navigate(`/admin/applicants/${job._id}`)}
                          style={{ padding:'5px 10px',background:'#f1f5f9',border:'none',borderRadius:6,cursor:'pointer',fontSize:'0.82rem' }}>👥 {job.applicationCount||0}</button>
                      </td>
                      <td style={{ padding:'12px 14px' }}>
                        <span style={{ background:job.isActive?'#d1fae5':'#fee2e2',color:job.isActive?'#065f46':'#991b1b',padding:'2px 8px',borderRadius:999,fontSize:'0.75rem' }}>
                          {job.isActive?'Active':'Closed'}
                        </span>
                      </td>
                      <td style={{ padding:'12px 14px',display:'flex',gap:6 }}>
                        <button onClick={()=>openEdit(job)} style={{ padding:'5px 10px',background:'#f1f5f9',border:'none',borderRadius:6,cursor:'pointer',fontSize:'0.82rem' }}>✏ Edit</button>
                        <button onClick={()=>handleDelete(job._id,job.title)} style={{ padding:'5px 10px',background:'#fee2e2',color:'#991b1b',border:'none',borderRadius:6,cursor:'pointer',fontSize:'0.82rem' }}>🗑</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        }

        {modal && (
          <div style={overlay} onClick={()=>setModal(false)}>
            <div style={mcard} onClick={e=>e.stopPropagation()}>
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18 }}>
                <strong style={{ fontSize:'1.05rem' }}>{editJob?'✏ Edit Job':'+ Post New Job'}</strong>
                <button onClick={()=>setModal(false)} style={{ background:'none',border:'none',fontSize:'1.4rem',cursor:'pointer',color:'#64748b' }}>×</button>
              </div>
              <form onSubmit={handleSave}>
                <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:10 }}>
                  {[['Job Title *','title','text','Frontend Developer Intern'],['Company *','company','text','Google, Flipkart...'],['Location','location','text','Remote / Bangalore'],['Duration','duration','text','3 months'],['Stipend','stipend','text','₹15,000/month']].map(([label,field,type,ph])=>(
                    <div key={field}>
                      <label style={{ display:'block',fontSize:'0.82rem',fontWeight:500,marginBottom:4 }}>{label}</label>
                      <input type={type} value={form[field]} onChange={set(field)} placeholder={ph} required={field==='title'||field==='company'} style={inp} />
                    </div>
                  ))}
                  <div>
                    <label style={{ display:'block',fontSize:'0.82rem',fontWeight:500,marginBottom:4 }}>Type</label>
                    <select value={form.type} onChange={set('type')} style={inp}>
                      <option value="internship">Internship</option>
                      <option value="job">Full-time Job</option>
                      <option value="part-time">Part-time</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display:'block',fontSize:'0.82rem',fontWeight:500,marginBottom:4 }}>Openings</label>
                    <input type="number" min="1" value={form.openings} onChange={set('openings')} style={inp} />
                  </div>
                  <div>
                    <label style={{ display:'block',fontSize:'0.82rem',fontWeight:500,marginBottom:4 }}>Deadline</label>
                    <input type="date" value={form.deadline} onChange={set('deadline')} style={inp} />
                  </div>
                </div>
                <div style={{ marginBottom:10 }}>
                  <label style={{ display:'block',fontSize:'0.82rem',fontWeight:500,marginBottom:4 }}>Required Skills * <span style={{ color:'#94a3b8' }}>(comma separated)</span></label>
                  <input value={form.requiredSkills} onChange={set('requiredSkills')} required placeholder="React, Node.js, MongoDB" style={inp} />
                </div>
                <div style={{ marginBottom:10 }}>
                  <label style={{ display:'block',fontSize:'0.82rem',fontWeight:500,marginBottom:4 }}>Description *</label>
                  <textarea value={form.description} onChange={set('description')} required rows={4} placeholder="Describe the role..." style={{ ...inp,resize:'vertical',minHeight:80 }} />
                </div>
                <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:14 }}>
                  <input type="checkbox" id="active" checked={form.isActive} onChange={set('isActive')} />
                  <label htmlFor="active" style={{ fontSize:'0.88rem' }}>Active (accepting applications)</label>
                </div>
                <div style={{ display:'flex',gap:8 }}>
                  <button type="submit" disabled={saving} style={{ padding:'9px 20px',background:saving?'#a5b4fc':'#4f46e5',color:'white',border:'none',borderRadius:8,cursor:saving?'not-allowed':'pointer',fontWeight:600 }}>
                    {saving?'Saving...':editJob?'Update Job':'Post Job'}
                  </button>
                  <button type="button" onClick={()=>setModal(false)} style={{ padding:'9px 20px',background:'#f1f5f9',border:'none',borderRadius:8,cursor:'pointer' }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
