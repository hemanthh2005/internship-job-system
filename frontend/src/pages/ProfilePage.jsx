import React, { useState, useRef } from 'react';
import Sidebar from '../components/Shared/Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { uploadResume, updateSkills, updateProfile } from '../utils/api.js';
import { toast } from 'react-toastify';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const isAdmin = user?.role === 'admin';
  const fileRef = useRef();
  const [uploading, setUploading] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [skills, setSkills] = useState(user?.skills || []);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name||'', college: user?.profile?.college||'',
    degree: user?.profile?.degree||'', graduationYear: user?.profile?.graduationYear||'',
    cgpa: user?.profile?.cgpa||'', phone: user?.profile?.phone||'', bio: user?.profile?.bio||'',
  });
  const set = f => e => setForm(p => ({...p, [f]: e.target.value}));
  const inp = { width:'100%', padding:'9px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:'0.9rem', outline:'none', boxSizing:'border-box' };

  const handleUpload = async e => {
    const file = e.target.files[0]; if (!file) return;
    const fd = new FormData(); fd.append('resume', file);
    setUploading(true);
    try {
      const res = await uploadResume(fd);
      setSkills(res.data.skills);
      await refreshUser();
      toast.success(`✅ Resume uploaded! Found ${res.data.skillCount} skills.`);
    } catch(err) { toast.error(err.response?.data?.message || 'Upload failed.'); }
    finally { setUploading(false); }
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) { setSkills(sk => [...sk, s]); setNewSkill(''); }
  };

  const handleSaveSkills = async () => {
    try { await updateSkills(skills); await refreshUser(); toast.success('Skills saved!'); }
    catch { toast.error('Failed to save.'); }
  };

  const handleSaveProfile = async e => {
    e.preventDefault(); setSaving(true);
    try {
      const profilePayload = isAdmin
        ? { phone: form.phone, bio: form.bio }
        : {
            college: form.college,
            degree: form.degree,
            graduationYear: Number(form.graduationYear),
            cgpa: Number(form.cgpa),
            phone: form.phone,
            bio: form.bio,
          };
      await updateProfile({ name: form.name, profile: profilePayload });
      await refreshUser(); toast.success('Profile updated!');
    } catch { toast.error('Failed to update.'); }
    finally { setSaving(false); }
  };

  const card = { background:'white', borderRadius:12, border:'1px solid #e2e8f0', padding:24, boxShadow:'0 1px 3px rgba(0,0,0,0.07)' };

  return (
    <div style={{ display:'flex',minHeight:'100vh' }}>
      <Sidebar />
      <main style={{ marginLeft:240,flex:1,padding:24,background:'#f8fafc' }}>
        <div style={{ marginBottom:20 }}>
          <h1 style={{ fontSize:'1.5rem',fontWeight:700 }}>{isAdmin ? '👤 Profile' : '👤 Profile & Resume'}</h1>
          <p style={{ color:'#64748b',marginTop:4 }}>
            {isAdmin ? 'Manage your admin profile information' : 'Manage your resume and skills'}
          </p>
        </div>

        {!isAdmin && (
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16 }}>
          {/* Resume Upload */}
          <div style={card}>
            <div style={{ fontWeight:600,marginBottom:14,fontSize:'1rem' }}>📄 Resume Upload</div>
            <div style={{ border:'2px dashed #e2e8f0',borderRadius:10,padding:'28px 20px',textAlign:'center',marginBottom:14 }}>
              <div style={{ fontSize:'2.5rem',marginBottom:8 }}>📁</div>
              <div style={{ fontWeight:600,marginBottom:4 }}>Upload Resume</div>
              <div style={{ color:'#64748b',fontSize:'0.85rem',marginBottom:14 }}>PDF or DOCX, max 5MB</div>
              <input type="file" ref={fileRef} accept=".pdf,.docx" onChange={handleUpload} style={{ display:'none' }} />
              <button onClick={() => fileRef.current.click()} disabled={uploading}
                style={{ padding:'8px 20px',background:uploading?'#a5b4fc':'#4f46e5',color:'white',border:'none',borderRadius:8,cursor:uploading?'not-allowed':'pointer',fontWeight:600 }}>
                {uploading ? '⏳ Extracting skills...' : '📤 Choose File'}
              </button>
            </div>
            {user?.resumePath && <div style={{ padding:'8px 12px',background:'#f0fdf4',borderRadius:6,fontSize:'0.82rem',color:'#065f46' }}>✅ Resume on file: {user.resumePath.split('/').pop()}</div>}
          </div>

          {/* Skills */}
          <div style={card}>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14 }}>
              <span style={{ fontWeight:600,fontSize:'1rem' }}>🛠 Skills ({skills.length})</span>
              <button onClick={handleSaveSkills} style={{ padding:'6px 14px',background:'#10b981',color:'white',border:'none',borderRadius:6,cursor:'pointer',fontSize:'0.82rem' }}>Save Skills</button>
            </div>
            <div style={{ display:'flex',gap:8,marginBottom:12 }}>
              <input value={newSkill} onChange={e=>setNewSkill(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addSkill()} placeholder="Add skill manually..."
                style={{ flex:1,padding:'8px 10px',border:'1px solid #e2e8f0',borderRadius:6,fontSize:'0.88rem',outline:'none' }} />
              <button onClick={addSkill} style={{ padding:'8px 14px',background:'#4f46e5',color:'white',border:'none',borderRadius:6,cursor:'pointer' }}>Add</button>
            </div>
            <div style={{ display:'flex',flexWrap:'wrap',gap:6,maxHeight:160,overflowY:'auto' }}>
              {skills.length === 0 ? <span style={{ color:'#94a3b8',fontSize:'0.85rem' }}>No skills yet. Upload resume or add manually.</span> :
                skills.map(s => (
                  <span key={s} onClick={()=>setSkills(sk=>sk.filter(x=>x!==s))}
                    style={{ background:'#e0e7ff',color:'#3730a3',padding:'3px 8px',borderRadius:999,fontSize:'0.78rem',cursor:'pointer' }}>
                    {s} ✕
                  </span>
                ))
              }
            </div>
            <div style={{ color:'#94a3b8',fontSize:'0.75rem',marginTop:6 }}>Click a skill to remove it</div>
          </div>
          </div>
        )}

        {/* Profile Form */}
        <div style={card}>
          <div style={{ fontWeight:600,marginBottom:16,fontSize:'1rem' }}>📝 Personal Information</div>
          <form onSubmit={handleSaveProfile}>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
              {(isAdmin
                ? [['Full Name','name','text','Admin User'],['Phone','phone','text','+91 9876543210']]
                : [['Full Name','name','text','John Doe'],['Phone','phone','text','+91 9876543210'],['College / University','college','text','IIT Bombay'],['Degree','degree','text','B.Tech CSE'],['Graduation Year','graduationYear','number','2025'],['CGPA','cgpa','number','8.5']]
              ).map(([label,field,type,ph]) => (
                <div key={field}>
                  <label style={{ display:'block',fontSize:'0.85rem',fontWeight:500,marginBottom:5 }}>{label}</label>
                  <input type={type} value={form[field]} onChange={set(field)} placeholder={ph} step={field==='cgpa'?'0.1':undefined} style={inp} />
                </div>
              ))}
            </div>
            <div style={{ marginTop:14 }}>
              <label style={{ display:'block',fontSize:'0.85rem',fontWeight:500,marginBottom:5 }}>Bio</label>
              <textarea value={form.bio} onChange={set('bio')} rows={3} placeholder="A short description about yourself..."
                style={{ ...inp, resize:'vertical', minHeight:80 }} />
            </div>
            <button type="submit" disabled={saving}
              style={{ marginTop:14,padding:'10px 22px',background:saving?'#a5b4fc':'#4f46e5',color:'white',border:'none',borderRadius:8,cursor:saving?'not-allowed':'pointer',fontWeight:600 }}>
              {saving ? 'Saving...' : '💾 Save Profile'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
