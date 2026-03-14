import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { lessonPlanAPI } from '../../services/api';

/* ── Review a single plan (route: /dashboard/review/:id) ───────────────── */
export const ReviewPlanPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [plan, setPlan]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason]     = useState('');
  const [acting, setActing]     = useState(false);
  const [success, setSuccess]   = useState('');

  useEffect(() => {
    lessonPlanAPI.getById(id)
      .then((r) => setPlan(r.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApprove = async () => {
    setActing(true);
    try {
      await lessonPlanAPI.approve(id);
      setSuccess('Lesson plan approved successfully!');
      setTimeout(() => navigate('/dashboard/plans'), 1500);
    } catch (e) {
      setError(e.message);
    } finally {
      setActing(false);
    }
  };

  const handleReject = async () => {
    if (!reason.trim()) return;
    setActing(true);
    try {
      await lessonPlanAPI.reject(id, reason);
      setSuccess('Lesson plan rejected.');
      setTimeout(() => navigate('/dashboard/plans'), 1500);
    } catch (e) {
      setError(e.message);
    } finally {
      setActing(false);
      setShowReject(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spin" /></div>;
  if (error && !plan) return <div className="alert alert--error" style={{ margin: 24 }}>{error}</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Review Lesson Plan</h1>
          <p className="page-subtitle">Approve or reject this submission.</p>
        </div>
        <button className="btn btn--ghost" onClick={() => navigate(-1)}>← Back</button>
      </div>

      {error   && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      {plan && (
        <div className="card" style={{ padding: 28 }}>
          {/* Meta */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, paddingBottom: 20, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
            <Meta label="Subject" value={plan.subject} />
            <Meta label="Topic" value={plan.topic} />
            <Meta label="BSM" value={<code style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: 4 }}>{plan.bsm}</code>} />
            <Meta label="Faculty" value={plan.facultyName} />
            <Meta label="Date" value={new Date(plan.date).toLocaleDateString()} />
            <Meta label="Status" value={<span className={`badge badge--${plan.status}`}>{plan.status}</span>} />
            {plan.createdBy && (
              <Meta label="Submitted by" value={`${plan.createdBy.firstName} ${plan.createdBy.lastName}`} />
            )}
          </div>

          <Section title="General Objective" text={plan.generalObjective} />
          <Section title="Specific Objectives" text={plan.specificObjectives} />
          <Section title="Real-Time Example" text={plan.realTimeExample} />

          {(plan.classActivitySchedule?.length > 0) && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 8 }}>Class Activity Schedule</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ background: 'var(--border)' }}>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)', textAlign: 'left' }}>Time</th>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)', textAlign: 'left' }}>Topic/Sub Topic / Teaching Points</th>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)', textAlign: 'left' }}>Teacher Activity</th>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)', textAlign: 'left' }}>Students Activity</th>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)', textAlign: 'left' }}>Tools</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(plan.classActivitySchedule || []).slice(0, 3).map((row, idx) => {
                      const phases = ['Prerequisite & Introduction', 'Development of Topic', 'Consolidation (summarization)'];
                      return (
                        <tr key={idx}>
                          <td style={{ border: '1px solid var(--border)', padding: 8, whiteSpace: 'pre-line' }}>{row.time || '—'}</td>
                          <td style={{ border: '1px solid var(--border)', padding: 8 }}>
                            <strong>{phases[idx]}</strong>
                            {(row.topicTeachingPoints || '').trim() && <><br /><span style={{ whiteSpace: 'pre-line' }}>{row.topicTeachingPoints}</span></>}
                          </td>
                          <td style={{ border: '1px solid var(--border)', padding: 8, whiteSpace: 'pre-line' }}>{row.teacherActivity || '—'}</td>
                          <td style={{ border: '1px solid var(--border)', padding: 8, whiteSpace: 'pre-line' }}>{row.studentsActivity || '—'}</td>
                          <td style={{ border: '1px solid var(--border)', padding: 8, whiteSpace: 'pre-line' }}>{row.tools || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(plan.homeworkAssignments ?? '').trim() && <Section title="Homework and assignments" text={plan.homeworkAssignments} />}
          {(plan.sessionClassOutcome ?? '').trim() && <Section title="Session / Class Outcome" text={plan.sessionClassOutcome} />}

          {plan.mappingPOs?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 8 }}>Mapping POs</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {plan.mappingPOs.map((po) => (
                  <span key={po} style={{ background: '#ede9fe', color: '#6d28d9', padding: '3px 10px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 500 }}>{po}</span>
                ))}
              </div>
            </div>
          )}

          {/* Action row */}
          {plan.status === 'submitted' && (
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
              <button className="btn btn--danger" disabled={acting} onClick={() => setShowReject(true)}>
                ✕ Reject
              </button>
              <button className={`btn btn--success ${acting ? 'btn--loading' : ''}`} disabled={acting} onClick={handleApprove}>
                {acting && <span className="btn-spinner" aria-hidden />}
                {acting ? 'Approving…' : '✓ Approve'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Reject Modal — portaled to body so backdrop fully covers viewport */}
      {showReject && createPortal(
        <div className="modal-backdrop" onClick={() => setShowReject(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Reject Lesson Plan</span>
              <button className="modal-close" onClick={() => setShowReject(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="field">
                <label>Reason for rejection <span style={{ color: '#ef4444' }}>*</span></label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                  placeholder="Explain clearly what needs to be improved…"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn--ghost" onClick={() => setShowReject(false)} disabled={acting}>Cancel</button>
              <button className={`btn btn--danger ${acting ? 'btn--loading' : ''}`} disabled={!reason.trim() || acting} onClick={handleReject}>
                {acting && <span className="btn-spinner" aria-hidden />}
                {acting ? 'Rejecting…' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

/* ── Review Queue list (route: /dashboard/review) ──────────────────────── */
export const ReviewQueuePage = () => {
  const navigate = useNavigate();
  const [plans, setPlans]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    lessonPlanAPI.getAll()
      .then((r) => setPlans((r.data ?? []).filter((p) => p.status === 'submitted')))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Review Queue</h1>
        <p className="page-subtitle">Plans awaiting your decision.</p>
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
                <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
              <p>No plans pending review. All caught up!</p>
            </div>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Subject</th><th>Topic</th><th>BSM</th><th>Teacher</th><th>Submitted</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((p) => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 500 }}>{p.subject}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{p.topic}</td>
                      <td><code style={{ fontSize: '0.78rem', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{p.bsm}</code></td>
                      <td style={{ fontSize: '0.85rem' }}>{p.createdBy?.firstName} {p.createdBy?.lastName}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn--primary btn--sm" onClick={() => navigate(`/dashboard/review/${p._id}`)}>
                          Review
                        </button>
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

const Meta = ({ label, value }) => (
  <div>
    <div style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{value}</div>
  </div>
);

const Section = ({ title, text }) => (
  <div style={{ marginBottom: 20 }}>
    <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 6 }}>{title}</div>
    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.7, whiteSpace: 'pre-line' }}>{text}</p>
  </div>
);