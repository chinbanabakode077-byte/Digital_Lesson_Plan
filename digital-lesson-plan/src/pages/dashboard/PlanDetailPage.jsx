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

      // All POs and PSOs from the official form
      const ALL_POS = ['PO1','PO2','PO3','PO4','PO5','PO6','PO7','PSO1','PSO2','PSO3'];
      const mappedSet = new Set((p.mappingPOs ?? []).map((x) => x.trim().toUpperCase()));

      // Build PO table header and tick row
      const poHeaders = ALL_POS.map((po) => `<th>${po}</th>`).join('');
      const poTicks   = ALL_POS.map((po) =>
        `<td>${mappedSet.has(po.toUpperCase()) ? '✓' : ''}</td>`
      ).join('');

      // Dotted lines helper — generates n lines of dotted underscores
      const dottedLines = (n) =>
        Array(n).fill('<div class="dot-line"></div>').join('');

      const formattedDate = p.date
        ? new Date(p.date).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
        : '';

      const win = window.open('', '_blank');
      win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Lesson Plan — ${p.subject}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 13px;
      color: #000;
      background: #fff;
      padding: 28px 36px;
      max-width: 780px;
      margin: 0 auto;
    }

    /* ── Header ── */
    .header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 18px;
      text-align: center;
      margin-bottom: 6px;
    }
    .logo-box {
      width: 64px;
      height: 64px;
      border: 2px solid #000;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      font-weight: bold;
      text-align: center;
      line-height: 1.3;
      padding: 6px;
      flex-shrink: 0;
    }
    .inst-name {
      font-size: 20px;
      font-weight: bold;
      letter-spacing: 0.5px;
    }
    .inst-sub {
      font-size: 11px;
      margin-top: 2px;
    }
    .plan-title {
      font-size: 16px;
      font-weight: bold;
      text-align: center;
      text-decoration: underline;
      margin: 10px 0 14px;
      letter-spacing: 1px;
    }

    /* ── Meta row ── */
    .meta-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 5px;
      font-size: 13px;
    }
    .meta-row .field {
      flex: 1;
    }
    .meta-row .field + .field { margin-left: 24px; }

    .meta-row2 {
      display: flex;
      gap: 0;
      margin-bottom: 14px;
      font-size: 13px;
    }
    .meta-row2 .f1 { flex: 2; }
    .meta-row2 .f2 { flex: 1; margin: 0 20px; }
    .meta-row2 .f3 { flex: 2; }

    .underline-val {
      display: inline-block;
      border-bottom: 1px solid #000;
      min-width: 160px;
    }
    .underline-val-lg {
      display: inline-block;
      border-bottom: 1px solid #000;
      min-width: 260px;
    }

    /* ── Section headings ── */
    .section-title {
      font-size: 13px;
      font-weight: bold;
      margin: 12px 0 4px;
    }

    /* ── Dotted lines ── */
    .dot-line {
      border-bottom: 1px dotted #555;
      height: 18px;
      margin-bottom: 2px;
      width: 100%;
    }
    .content-text {
      white-space: pre-line;
      line-height: 1.85;
      font-size: 13px;
      padding: 2px 0;
    }

    /* ── PO list ── */
    .po-list {
      margin: 6px 0 10px 18px;
      font-size: 12.5px;
      line-height: 1.8;
    }

    /* ── PO table ── */
    .po-map-title {
      font-size: 13px;
      font-weight: bold;
      margin: 10px 0 5px;
    }
    .po-table {
      border-collapse: collapse;
      width: 100%;
      margin-bottom: 14px;
    }
    .po-table th, .po-table td {
      border: 1px solid #000;
      text-align: center;
      padding: 5px 4px;
      font-size: 12px;
      min-width: 56px;
    }
    .po-table th { font-weight: bold; background: #f5f5f5; }
    .po-table td { height: 26px; }

    /* ── Real time section ── */
    .rt-label {
      font-size: 13px;
      font-weight: bold;
      margin-top: 10px;
    }

    /* ── Footer signature ── */
    .footer {
      display: flex;
      justify-content: space-between;
      margin-top: 32px;
      font-size: 12px;
    }
    .sig-line {
      border-top: 1px solid #000;
      width: 160px;
      padding-top: 4px;
      text-align: center;
    }

    @media print {
      body { padding: 16px 20px; }
      @page { size: A4; margin: 12mm 14mm; }
    }
  </style>
</head>
<body>

  <!-- Institution Header -->
  <div class="header">
    <div class="logo-box">NIT<br/>Polytechnic</div>
    <div>
      <div class="inst-name">NIT POLYTECHNIC, NAGPUR</div>
      <div class="inst-sub">All Programmes are NBA Accredited</div>
    </div>
  </div>

  <div class="plan-title">LESSON PLAN</div>

  <!-- Row 1: B/S/M and Subject -->
  <div class="meta-row">
    <div class="field">B/S/M : <span class="underline-val-lg">${p.bsm}</span></div>
    <div class="field">Subject : <span class="underline-val">${p.subject}</span></div>
  </div>

  <!-- Row 2: Topic, Date, Name & Faculty -->
  <div class="meta-row2" style="margin-bottom:14px;">
    <span class="f1">Topic : <span class="underline-val">${p.topic}</span></span>
    <span class="f2">Date : <span class="underline-val">${formattedDate}</span></span>
    <span class="f3">Name &amp; Faculty : <span class="underline-val">${p.facultyName}</span></span>
  </div>

  <!-- General Objectives -->
  <div class="section-title">*General Objectives :</div>
  <div class="content-text">${p.generalObjective}</div>
  ${dottedLines(2)}

  <!-- Specific Objectives -->
  <div class="section-title">*Specific Objectives (Topic outcome)</div>
  <div class="content-text">${p.specificObjectives}</div>
  ${dottedLines(3)}

  <!-- Program Outcomes -->
  <div class="section-title">*Program outcome (PO's)</div>
  <ol class="po-list">
    <li>Basic and Discipline specific knowledge</li>
    <li>Problem analysis</li>
    <li>Design / development of solutions</li>
    <li>Engineering Tools, Experimentation and Testing</li>
    <li>Engineering practices for society, sustainability and environment</li>
    <li>Project Management</li>
    <li>Life-Long Learning</li>
  </ol>

  <!-- POs & PSOs Mapped -->
  <div class="po-map-title">PO'S &amp; PSO'S mapped</div>
  <table class="po-table">
    <thead><tr>${poHeaders}</tr></thead>
    <tbody><tr>${poTicks}</tr></tbody>
  </table>

  <!-- Real Time Examples -->
  <div class="rt-label">Real Time examples related to topics</div>
  <div class="content-text">${p.realTimeExample}</div>
  ${dottedLines(4)}

  <!-- Footer signatures -->
  <div class="footer">
    <div>
      <div class="sig-line">Teacher's Signature</div>
    </div>
    <div>
      <div class="sig-line">HOD's Signature</div>
    </div>
  </div>

  <script>window.onload = () => { window.focus(); window.print(); }</script>
</body>
</html>`);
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