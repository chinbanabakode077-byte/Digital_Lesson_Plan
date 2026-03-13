import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { lessonPlanAPI } from '../../services/api';

const PlanDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [plan, setPlan]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    lessonPlanAPI.getById(id)
      .then((r) => setPlan(r.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePrint = async () => {
    try {
      const r = await lessonPlanAPI.print(id);
      const p = r.data;
      const win = window.open('', '_blank');
      win.document.write(`
        <html><head><title>Lesson Plan - ${p.subject}</title>
        <style>
          body { font-family: Georgia, serif; max-width: 700px; margin: 40px auto; color: #111; }
          h1 { font-size: 1.4rem; margin-bottom: 4px; }
          .meta { color: #555; font-size: 0.9rem; margin-bottom: 24px; }
          .section { margin-bottom: 20px; }
          .section h3 { font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.06em; color: #888; margin-bottom: 6px; }
          .section p { font-size: 1rem; white-space: pre-line; }
          .pills { display: flex; gap: 8px; flex-wrap: wrap; }
          .pill { background: #f1f5f9; padding: 3px 10px; border-radius: 20px; font-size: 0.85rem; }
          @media print { body { margin: 0; } }
        </style></head><body>
        <h1>${p.subject} — ${p.topic}</h1>
        <div class="meta">BSM: ${p.bsm} &nbsp;|&nbsp; Date: ${new Date(p.date).toLocaleDateString()} &nbsp;|&nbsp; Faculty: ${p.facultyName}</div>
        <div class="section"><h3>General Objective</h3><p>${p.generalObjective}</p></div>
        <div class="section"><h3>Specific Objectives</h3><p>${p.specificObjectives}</p></div>
        <div class="section"><h3>Real-Time Example</h3><p>${p.realTimeExample}</p></div>
        ${p.mappingPOs?.length ? `<div class="section"><h3>Mapping POs</h3><div class="pills">${p.mappingPOs.map((x) => `<span class="pill">${x}</span>`).join('')}</div></div>` : ''}
        <div class="section"><h3>Created By</h3><p>${p.createdBy?.firstName} ${p.createdBy?.lastName} (${p.createdBy?.email})</p></div>
        ${p.reviewedBy ? `<div class="section"><h3>Reviewed By</h3><p>${p.reviewedBy?.firstName} ${p.reviewedBy?.lastName}</p></div>` : ''}
        <script>window.onload = () => window.print();</script>
        </body></html>
      `);
      win.document.close();
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading) return <div className="page-loader"><div className="spin" /></div>;
  if (error)   return <div className="alert alert--error" style={{ margin: 24 }}>{error}</div>;
  if (!plan)   return null;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h1 className="page-title">{plan.subject}</h1>
          <p className="page-subtitle">{plan.topic}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn--ghost" onClick={() => navigate(-1)}>← Back</button>
          {plan.status === 'approved' && (
            <button className="btn btn--primary" onClick={handlePrint}>🖨 Print</button>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 28 }}>
        {/* Status banner for rejected */}
        {plan.status === 'rejected' && plan.rejectionReason && (
          <div className="alert alert--error" style={{ marginBottom: 24 }}>
            <strong>Rejection reason:</strong> {plan.rejectionReason}
          </div>
        )}

        {/* Meta row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginBottom: 28, paddingBottom: 20, borderBottom: '1px solid var(--border)' }}>
          <Meta label="BSM" value={<code style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: 4, fontSize: '0.85rem' }}>{plan.bsm}</code>} />
          <Meta label="Date" value={new Date(plan.date).toLocaleDateString()} />
          <Meta label="Faculty" value={plan.facultyName} />
          <Meta label="Status" value={<span className={`badge badge--${plan.status}`}>{plan.status}</span>} />
          {plan.createdBy && <Meta label="Created by" value={`${plan.createdBy.firstName} ${plan.createdBy.lastName}`} />}
          {plan.reviewedBy && <Meta label="Reviewed by" value={`${plan.reviewedBy.firstName} ${plan.reviewedBy.lastName}`} />}
        </div>

        {/* Content sections */}
        <Section title="General Objective" text={plan.generalObjective} />
        <Section title="Specific Objectives" text={plan.specificObjectives} />
        <Section title="Real-Time Example" text={plan.realTimeExample} />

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
      </div>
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

export default PlanDetailPage;