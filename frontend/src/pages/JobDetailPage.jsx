import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Shared/Sidebar.jsx';
import { getJobById, applyForJob } from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { calculateMatchPercentage } from '../utils/matchHelper.js';
import { toast } from 'react-toastify';

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    getJobById(id).then(r => setJob(r.data.job)).catch(() => toast.error('Job not found')).finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await applyForJob(id, { coverLetter });
      setApplied(true); setShowForm(false);
      toast.success('Application submitted!');
    } catch (err) { toast.error(err.response?.data?.message || 'Could not apply.'); }
    finally { setApplying(false); }
  };

  if (loading) return <div style={{ display:'flex',minHeight:'100vh' }}><Sidebar /><main style={{ marginLeft:240,flex:1,display:'flex',alignItems:'center',justifyContent:'center' }}><div style={{ width:36,height:36,border:'4px solid #e2e8f0',borderTopColor:'#4f46e5',borderRadius:'50%',animation:'spin 0.7s linear infinite' }}></div><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></main></div>;
  if (!job) return <div style={{ display:'flex',minHeight:'100vh' }}><Sidebar /><main style={{ marginLeft:240,flex:1,padding:24 }}>Job not found.</main></div>;

  const match = user?.skills?.length ? calculateMatchPercentage(user.skills, job.requiredSkills) : null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: 24, background: '#f8fafc' }}>
        <button onClick={() => navigate(-1)} style={{ padding: '6px 14px', background: '#f1f5f9', border: 'none', borderRadius: 6, cursor: 'pointer', marginBottom: 20 }}>← Back</button>

        <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>{job.title}</h1>
              <div style={{ color: '#64748b', marginTop: 4, fontSize: '1rem' }}>🏢 {job.company}</div>
            </div>
            <span style={{ background: '#dbeafe', color: '#1e40af', padding: '4px 12px', borderRadius: 999, fontSize: '0.85rem', fontWeight: 500, alignSelf: 'flex-start' }}>{job.type}</span>
          </div>

          {/* Meta grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 10, marginBottom: 20 }}>
            {[['📍','Location',job.location],['⏱','Duration',job.duration||'N/A'],['💰','Stipend',job.stipend||'N/A'],['👥','Openings',job.openings],['⏰','Deadline',job.deadline?new Date(job.deadline).toLocaleDateString():'Open']].map(([icon,label,val]) => (
              <div key={label} style={{ background: '#f8fafc', borderRadius: 8, padding: '10px 14px' }}>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{icon} {label}</div>
                <div style={{ fontWeight: 600, marginTop: 2, fontSize: '0.88rem' }}>{val}</div>
              </div>
            ))}
          </div>

          {/* Match score */}
          {match && (
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '14px 16px', marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <strong style={{ color: '#1e40af' }}>Your Skill Match</strong>
                <strong style={{ color: '#4f46e5' }}>{match.percentage}%</strong>
              </div>
              <div style={{ height: 8, background: '#dbeafe', borderRadius: 999, overflow: 'hidden', marginBottom: 8 }}>
                <div style={{ height: '100%', width: `${match.percentage}%`, background: 'linear-gradient(90deg,#4f46e5,#0ea5e9)', borderRadius: 999 }}></div>
              </div>
              <div style={{ fontSize: '0.8rem', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <span style={{ color: '#065f46' }}>✅ Have: {match.matchedSkills.join(', ') || 'None'}</span>
                {match.missingSkills.length > 0 && <span style={{ color: '#991b1b' }}>❌ Missing: {match.missingSkills.join(', ')}</span>}
              </div>
            </div>
          )}

          <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '16px 0' }} />
          <h3 style={{ marginBottom: 10 }}>About this Role</h3>
          <p style={{ color: '#475569', lineHeight: 1.75 }}>{job.description}</p>

          <h3 style={{ marginTop: 20, marginBottom: 10 }}>Required Skills</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {job.requiredSkills?.map(s => {
              const has = match?.matchedSkills?.includes(s.toLowerCase());
              return <span key={s} style={{ padding: '3px 10px', borderRadius: 999, fontSize: '0.82rem', background: has ? '#d1fae5' : '#e0e7ff', color: has ? '#065f46' : '#3730a3' }}>{s}</span>;
            })}
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '20px 0' }} />

          {showForm ? (
            <div>
              <h3 style={{ marginBottom: 10 }}>Cover Letter (Optional)</h3>
              <textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)} rows={4}
                placeholder="Tell the employer why you're a great fit..."
                style={{ width: '100%', padding: 10, border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.9rem', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }} />
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <button onClick={handleApply} disabled={applying}
                  style={{ padding: '10px 22px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
                  {applying ? 'Submitting...' : '📤 Submit Application'}
                </button>
                <button onClick={() => setShowForm(false)} style={{ padding: '10px 22px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer' }}>Cancel</button>
              </div>
            </div>
          ) : (
            <button disabled={applied || !job.isActive} onClick={() => setShowForm(true)}
              style={{ padding: '12px 28px', background: applied ? '#d1fae5' : !job.isActive ? '#f1f5f9' : '#4f46e5', color: applied ? '#065f46' : !job.isActive ? '#94a3b8' : 'white', border: 'none', borderRadius: 8, cursor: applied || !job.isActive ? 'not-allowed' : 'pointer', fontSize: '1rem', fontWeight: 600 }}>
              {applied ? '✓ Application Submitted' : !job.isActive ? 'Applications Closed' : '🚀 Apply Now'}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
