import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Shared/Sidebar.jsx';
import { getRecommendations, applyForJob } from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { toast } from 'react-toastify';

const labelColor = l => l === 'Excellent Match' ? '#065f46' : l === 'Good Match' ? '#1e40af' : '#92400e';
const labelBg = l => l === 'Excellent Match' ? '#d1fae5' : l === 'Good Match' ? '#dbeafe' : '#fef3c7';

export default function RecommendationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);

  useEffect(() => {
    getRecommendations().then(r => setJobs(r.data.jobs || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleApply = async (jobId, title) => {
    setApplying(jobId);
    try {
      await applyForJob(jobId, {});
      toast.success(`Applied for ${title}!`);
      setJobs(j => j.map(x => x._id === jobId ? { ...x, alreadyApplied: true } : x));
    } catch (err) { toast.error(err.response?.data?.message || 'Could not apply.'); }
    finally { setApplying(null); }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: 24, background: '#f8fafc' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>⭐ Job Recommendations</h1>
          <p style={{ color: '#64748b', marginTop: 4 }}>Jobs ranked by skill match</p>
        </div>

        {!user?.skills?.length && (
          <div style={{ background: '#fef3c7', border: '1px solid #fcd34d', borderRadius: 8, padding: '12px 16px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>⚠️ Upload your resume to get recommendations!</span>
            <button onClick={() => navigate('/profile')} style={{ padding: '6px 14px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' }}>Upload Resume</button>
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <div style={{ width: 36, height: 36, border: '4px solid #e2e8f0', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }}></div>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : jobs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
            <div>No recommendations. Upload your resume first!</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 16 }}>
            {jobs.map(job => (
              <div key={job._id} style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{job.title}</div>
                    <div style={{ color: '#64748b', fontSize: '0.85rem' }}>🏢 {job.company}</div>
                  </div>
                  <span style={{ background: labelBg(job.recommendationLabel), color: labelColor(job.recommendationLabel), padding: '3px 8px', borderRadius: 999, fontSize: '0.72rem', fontWeight: 500, whiteSpace: 'nowrap', alignSelf: 'flex-start' }}>
                    {job.recommendationLabel}
                  </span>
                </div>

                {/* Match bar */}
                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                    <span style={{ color: '#64748b' }}>Skill Match</span>
                    <strong>{job.matchPercentage}%</strong>
                  </div>
                  <div style={{ height: 6, background: '#f1f5f9', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${job.matchPercentage}%`, background: 'linear-gradient(90deg,#4f46e5,#0ea5e9)', borderRadius: 999 }}></div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, fontSize: '0.8rem', color: '#64748b', marginBottom: 10 }}>
                  <span>📍 {job.location}</span>
                  <span>⏱ {job.type}</span>
                  {job.stipend && <span>💰 {job.stipend}</span>}
                </div>

                {job.matchedSkills?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
                    {job.matchedSkills.slice(0, 4).map(s => (
                      <span key={s} style={{ background: '#d1fae5', color: '#065f46', padding: '2px 7px', borderRadius: 999, fontSize: '0.72rem' }}>✓ {s}</span>
                    ))}
                  </div>
                )}
                {job.missingSkills?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
                    {job.missingSkills.slice(0, 3).map(s => (
                      <span key={s} style={{ background: '#fee2e2', color: '#991b1b', padding: '2px 7px', borderRadius: 999, fontSize: '0.72rem' }}>✗ {s}</span>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button onClick={() => navigate(`/jobs/${job._id}`)}
                    style={{ flex: 1, padding: '7px', background: '#f1f5f9', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>
                    View Details
                  </button>
                  <button disabled={applying === job._id || job.alreadyApplied} onClick={() => handleApply(job._id, job.title)}
                    style={{ flex: 1, padding: '7px', background: job.alreadyApplied ? '#d1fae5' : '#4f46e5', color: job.alreadyApplied ? '#065f46' : 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>
                    {job.alreadyApplied ? '✓ Applied' : applying === job._id ? '...' : 'Quick Apply'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
