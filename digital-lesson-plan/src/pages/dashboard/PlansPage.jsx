import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { lessonPlanAPI } from '../../services/api';

const PlansPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [plans, setPlans]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [actionId, setActionId] = useState(null); // plan being acted on

  const load = async () => {
    setLoading(true);
    setError('');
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

  useEffect(() => { load(); }, [user.role]);

  const handleSubmit = async (id) => {
    setActionId(id);
    try {
      await lessonPlanAPI.submit(id);
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setActionId(null);
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h1 className="page-title">
            {user.role === 'Teacher' ? 'My Lesson Plans' : 'All Lesson Plans'}
          </h1>
          <p className="page-subtitle">
            {user.role === 'Teacher'
              ? 'Manage and submit your lesson plans.'
              : 'View all lesson plans across teachers.'}
          </p>
        </div>
        {user.role === 'Teacher' && (
          <button className="btn btn--primary" onClick={() => navigate('/dashboard/create')}>
            + New Plan
          </button>
        )}
      </div>

      {loading ? (
        <div className="page-loader"><div className="spin" /></div>
      ) : error ? (
        <div className="alert alert--error">{error}</div>
      ) : (
        <div className="card">
          {plans.length === 0 ? (
            <div className="empty-state">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p>No lesson plans found.</p>
            </div>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Topic</th>
                    <th>BSM</th>
                    {user.role !== 'Teacher' && <th>Teacher</th>}
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((p) => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 500 }}>{p.subject}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{p.topic}</td>
                      <td>
                        <code style={{ fontSize: '0.78rem', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>
                          {p.bsm}
                        </code>
                      </td>
                      {user.role !== 'Teacher' && (
                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          {p.createdBy?.firstName} {p.createdBy?.lastName}
                        </td>
                      )}
                      <td><span className={`badge badge--${p.status}`}>{p.status}</span></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            className="btn btn--ghost btn--sm"
                            onClick={() => navigate(`/dashboard/plans/${p._id}`)}
                          >
                            View
                          </button>
                          {user.role === 'Teacher' && (p.status === 'draft' || p.status === 'rejected') && (
                            <>
                              <button
                                className="btn btn--ghost btn--sm"
                                onClick={() => navigate(`/dashboard/plans/${p._id}/edit`)}
                              >
                                Edit
                              </button>
                              <button
                                className={`btn btn--primary btn--sm ${actionId === p._id ? 'btn--loading' : ''}`}
                                disabled={actionId === p._id}
                                onClick={() => handleSubmit(p._id)}
                              >
                                {actionId === p._id && <span className="btn-spinner" aria-hidden />}
                                {actionId === p._id ? 'Submitting…' : 'Submit'}
                              </button>
                            </>
                          )}
                          {(user.role === 'HOD' || user.role === 'Principal') && p.status === 'submitted' && (
                            <button
                              className="btn btn--primary btn--sm"
                              onClick={() => navigate(`/dashboard/review/${p._id}`)}
                            >
                              Review
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PlansPage;