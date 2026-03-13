import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { lessonPlanAPI } from '../../services/api';

const STATUS_ORDER = ['draft', 'submitted', 'approved', 'rejected'];

const OverviewPage = () => {
  const { user } = useAuth();
  const [plans, setPlans]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = user.role === 'Teacher'
          ? await lessonPlanAPI.getOwn()
          : await lessonPlanAPI.getAll();
        setPlans(res.data ?? []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user.role]);

  const counts = STATUS_ORDER.reduce((acc, s) => {
    acc[s] = plans.filter((p) => p.status === s).length;
    return acc;
  }, {});

  const recent = [...plans]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const STATS = user.role === 'Teacher'
    ? [
        { label: 'Total Plans',  value: plans.length,       color: '#6366f1' },
        { label: 'Drafts',       value: counts.draft,       color: '#64748b' },
        { label: 'Submitted',    value: counts.submitted,   color: '#f59e0b' },
        { label: 'Approved',     value: counts.approved,    color: '#10b981' },
        { label: 'Rejected',     value: counts.rejected,    color: '#ef4444' },
      ]
    : [
        { label: 'Total Plans',    value: plans.length,      color: '#6366f1' },
        { label: 'Pending Review', value: counts.submitted,  color: '#f59e0b' },
        { label: 'Approved',       value: counts.approved,   color: '#10b981' },
        { label: 'Rejected',       value: counts.rejected,   color: '#ef4444' },
      ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Good {timeGreeting()}, {user.firstName} 👋
        </h1>
        <p className="page-subtitle">
          {user.role === 'Teacher' && 'Here\'s a summary of your lesson plans.'}
          {user.role === 'HOD'     && 'Review and manage lesson plans submitted by teachers.'}
          {user.role === 'Principal' && 'Overview of all lesson plan activity across the institution.'}
        </p>
      </div>

      {loading ? (
        <div className="page-loader"><div className="spin" /></div>
      ) : error ? (
        <div className="alert alert--error">{error}</div>
      ) : (
        <>
          {/* Stats */}
          <div className="stat-grid">
            {STATS.map((s) => (
              <div className="stat-card" key={s.label}
                style={{ borderTop: `3px solid ${s.color}` }}>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Recent activity */}
          <div className="card" style={{ animation: 'pgFadeUp 0.5s ease both' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                Recent Plans
              </span>
            </div>
            {recent.length === 0 ? (
              <div className="empty-state">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p>No lesson plans yet.</p>
              </div>
            ) : (
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Topic</th>
                      <th>BSM</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((p) => (
                      <tr key={p._id}>
                        <td style={{ fontWeight: 500 }}>{p.subject}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{p.topic}</td>
                        <td><code style={{ fontSize: '0.78rem', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{p.bsm}</code></td>
                        <td><span className={`badge badge--${p.status}`}>{p.status}</span></td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          {new Date(p.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const timeGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
};

export default OverviewPage;