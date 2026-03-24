import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Shared/Sidebar.jsx';
import { getAllJobs } from '../utils/api.js';

export default function JobListPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    getAllJobs({ search, type: typeFilter, page, limit: 9 })
      .then(res => { setJobs(res.data.jobs); setTotalPages(res.data.totalPages); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, typeFilter, page]);

  const typeBadge = t => ({ internship: '#dbeafe:#1e40af', job: '#d1fae5:#065f46', 'part-time': '#fef3c7:#92400e' }[t] || '#f1f5f9:#64748b').split(':');

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: 24, background: '#f8fafc' }}>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>💼 Browse Jobs & Internships</h1>
          <p style={{ color: '#64748b', marginTop: 4 }}>Explore all available opportunities</p>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="🔍 Search by title, company..."
            style={{ flex: 1, padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.9rem', outline: 'none' }} />
          <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
            style={{ padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.9rem', outline: 'none', background: 'white' }}>
            <option value="">All Types</option>
            <option value="internship">Internship</option>
            <option value="job">Full-time Job</option>
            <option value="part-time">Part-time</option>
          </select>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <div style={{ width: 36, height: 36, border: '4px solid #e2e8f0', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }}></div>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : jobs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
            <div>No jobs found. Try a different search.</div>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 16 }}>
              {jobs.map(job => {
                const [bg, clr] = typeBadge(job.type);
                return (
                  <div key={job._id} onClick={() => navigate(`/jobs/${job._id}`)}
                    style={{ background: 'white', borderRadius: 12, border: '1px solid #e2e8f0', padding: 20, cursor: 'pointer', transition: 'box-shadow 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.12)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.07)'}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>{job.title}</div>
                    <div style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: 10 }}>🏢 {job.company}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                      <span style={{ background: bg, color: clr, padding: '2px 8px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 500 }}>{job.type}</span>
                      <span style={{ background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: 999, fontSize: '0.75rem' }}>📍 {job.location}</span>
                      {job.stipend && <span style={{ background: '#d1fae5', color: '#065f46', padding: '2px 8px', borderRadius: 999, fontSize: '0.75rem' }}>💰 {job.stipend}</span>}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {job.requiredSkills?.slice(0, 4).map(s => (
                        <span key={s} style={{ background: '#e0e7ff', color: '#3730a3', padding: '2px 7px', borderRadius: 999, fontSize: '0.72rem' }}>{s}</span>
                      ))}
                      {job.requiredSkills?.length > 4 && <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>+{job.requiredSkills.length - 4}</span>}
                    </div>
                    {job.deadline && <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: 8 }}>⏰ Deadline: {new Date(job.deadline).toLocaleDateString()}</div>}
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 24, alignItems: 'center' }}>
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                  style={{ padding: '6px 14px', background: '#f1f5f9', border: 'none', borderRadius: 6, cursor: page === 1 ? 'not-allowed' : 'pointer' }}>← Prev</button>
                <span style={{ fontSize: '0.88rem', color: '#64748b' }}>Page {page} of {totalPages}</span>
                <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                  style={{ padding: '6px 14px', background: '#f1f5f9', border: 'none', borderRadius: 6, cursor: page === totalPages ? 'not-allowed' : 'pointer' }}>Next →</button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
