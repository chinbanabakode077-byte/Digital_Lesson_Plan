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
    .logo-img {
      width: 72px;
      height: 72px;
      object-fit: contain;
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

    /* ── Class Activity Schedule table ── */
    .activity-schedule-block {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .activity-table {
      border-collapse: collapse;
      width: 100%;
      margin: 10px 0 14px;
      font-size: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .activity-table th, .activity-table td {
      border: 1px solid #000;
      padding: 6px 8px;
      text-align: left;
      vertical-align: top;
    }
    .activity-table th { font-weight: bold; background: #f5f5f5; }
    .activity-cell { white-space: pre-line; line-height: 1.4; }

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
      .activity-schedule-block, .activity-schedule-block table {
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }
    }
  </style>
</head>
<body>

  <!-- Institution Header -->
  <div class="header">
    <img class="logo-img" src="data:image/png;base64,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" alt="NIT Polytechnic Logo" />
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

  <!-- Class Activity Schedule (keep on one page when printing) -->
  <div class="activity-schedule-block">
  <div class="section-title" style="margin-top: 16px;">Class Activity Schedule</div>
  <table class="activity-table">
    <thead>
      <tr><th>Time</th><th>Topic/Sub Topic / Teaching Points</th><th>Teacher Activity</th><th>Students Activity</th><th>Tools used for Teaching-learning</th></tr>
    </thead>
    <tbody>
      ${(() => {
        const phases = ['Prerequisite & Introduction', 'Development of Topic', 'Consolidation (summarization)'];
        const rows = (p.classActivitySchedule || []).slice(0, 3);
        while (rows.length < 3) rows.push({});
        const esc = (s) => (s == null ? '' : String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        return rows.map((row, i) => `<tr>
          <td class="activity-cell">${esc(row.time)}</td>
          <td class="activity-cell"><strong>${i === 0 ? '*' : ''} ${esc(phases[i])}</strong><br/>${esc(row.topicTeachingPoints)}</td>
          <td class="activity-cell">${esc(row.teacherActivity)}</td>
          <td class="activity-cell">${esc(row.studentsActivity)}</td>
          <td class="activity-cell">${esc(row.tools)}</td>
        </tr>`).join('');
      })()}
    </tbody>
  </table>
  </div>

  <div class="section-title">* Homework and assignments</div>
  <div class="content-text">${(p.homeworkAssignments || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
  ${dottedLines(2)}

  <div class="section-title">* Session / Class Outcome (write after completion of class)</div>
  <div class="content-text">${(p.sessionClassOutcome || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
  ${dottedLines(2)}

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