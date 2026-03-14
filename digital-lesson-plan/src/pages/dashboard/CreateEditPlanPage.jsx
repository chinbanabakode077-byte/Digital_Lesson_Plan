import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { lessonPlanAPI } from '../../services/api';

const ACTIVITY_PHASES = [
  'Prerequisite & Introduction',
  'Development of Topic',
  'Consolidation (summarization)',
];

const emptyScheduleRow = () => ({
  time: '',
  topicTeachingPoints: '',
  teacherActivity: '',
  studentsActivity: '',
  tools: '',
});

const EMPTY = {
  bsm: '', subject: '', topic: '', date: '',
  facultyName: '', generalObjective: '',
  specificObjectives: '', mappingPOs: [],
  realTimeExample: '',
  classActivitySchedule: [emptyScheduleRow(), emptyScheduleRow(), emptyScheduleRow()],
  homeworkAssignments: '',
  sessionClassOutcome: '',
};

const CreateEditPlanPage = () => {
  const { id } = useParams();       // present on edit
  const isEdit  = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm]       = useState(EMPTY);
  const [poList, setPoList]   = useState([]); // { code, label } from API
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  // Load PO list and optionally existing plan
  useEffect(() => {
    const load = async () => {
      try {
        const [poRes, planRes] = await Promise.all([
          lessonPlanAPI.getProgramOutcomes(),
          isEdit ? lessonPlanAPI.getById(id) : Promise.resolve(null),
        ]);
        setPoList(poRes.data ?? []);
        if (isEdit && planRes?.data) {
          const p = planRes.data;
          const schedule = Array.isArray(p.classActivitySchedule) && p.classActivitySchedule.length >= 3
            ? p.classActivitySchedule.slice(0, 3).map((row) => ({
                time: row.time ?? '',
                topicTeachingPoints: row.topicTeachingPoints ?? '',
                teacherActivity: row.teacherActivity ?? '',
                studentsActivity: row.studentsActivity ?? '',
                tools: row.tools ?? '',
              }))
            : [emptyScheduleRow(), emptyScheduleRow(), emptyScheduleRow()];
          while (schedule.length < 3) schedule.push(emptyScheduleRow());
          setForm({
            bsm:                  p.bsm,
            subject:              p.subject,
            topic:                p.topic,
            date:                 p.date?.split('T')[0] ?? '',
            facultyName:          p.facultyName,
            generalObjective:     p.generalObjective,
            specificObjectives:   p.specificObjectives,
            mappingPOs:           p.mappingPOs ?? [],
            realTimeExample:      p.realTimeExample,
            classActivitySchedule: schedule,
            homeworkAssignments:  p.homeworkAssignments ?? '',
            sessionClassOutcome:  p.sessionClassOutcome ?? '',
          });
        }
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setError('');
  };

  const togglePO = (code) => {
    setForm((p) => ({
      ...p,
      mappingPOs: p.mappingPOs.includes(code)
        ? p.mappingPOs.filter((c) => c !== code)
        : [...p.mappingPOs, code],
    }));
    setError('');
  };

  const updateSchedule = (rowIndex, field, value) => {
    setForm((p) => {
      const next = [...(p.classActivitySchedule || [emptyScheduleRow(), emptyScheduleRow(), emptyScheduleRow()])];
      while (next.length < 3) next.push(emptyScheduleRow());
      next[rowIndex] = { ...next[rowIndex], [field]: value };
      return { ...p, classActivitySchedule: next };
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    const schedule = (form.classActivitySchedule || []).slice(0, 3).map((row) => ({
      time: row?.time ?? '',
      topicTeachingPoints: row?.topicTeachingPoints ?? '',
      teacherActivity: row?.teacherActivity ?? '',
      studentsActivity: row?.studentsActivity ?? '',
      tools: row?.tools ?? '',
    }));
    while (schedule.length < 3) schedule.push(emptyScheduleRow());
    const payload = {
      ...form,
      mappingPOs: Array.isArray(form.mappingPOs) ? form.mappingPOs : [],
      classActivitySchedule: schedule,
      homeworkAssignments: form.homeworkAssignments ?? '',
      sessionClassOutcome: form.sessionClassOutcome ?? '',
    };

    try {
      if (isEdit) {
        await lessonPlanAPI.update(id, payload);
        setSuccess('Plan updated successfully!');
      } else {
        await lessonPlanAPI.create(payload);
        setSuccess('Plan created successfully!');
        setTimeout(() => navigate('/dashboard/plans'), 1200);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spin" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{isEdit ? 'Edit Lesson Plan' : 'Create Lesson Plan'}</h1>
        <p className="page-subtitle">
          {isEdit ? 'Update the fields below and save.' : 'Fill in the details below to draft a new lesson plan.'}
        </p>
      </div>

      <div className="card" style={{ padding: 24 }}>
        {error   && <div className="alert alert--error">{error}</div>}
        {success && <div className="alert alert--success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid" style={{ marginBottom: 16 }}>
            <div className="field">
              <label>BSM <span style={{ color: '#ef4444' }}>*</span></label>
              <input name="bsm" value={form.bsm} onChange={handleChange}
                placeholder="e.g. CO6K-A" required />
            </div>
            <div className="field">
              <label>Subject <span style={{ color: '#ef4444' }}>*</span></label>
              <input name="subject" value={form.subject} onChange={handleChange}
                placeholder="e.g. Software Engineering" required />
            </div>
            <div className="field">
              <label>Topic <span style={{ color: '#ef4444' }}>*</span></label>
              <input name="topic" value={form.topic} onChange={handleChange}
                placeholder="e.g. SDLC Models" required />
            </div>
            <div className="field">
              <label>Date <span style={{ color: '#ef4444' }}>*</span></label>
              <input name="date" type="date" value={form.date} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Faculty Name <span style={{ color: '#ef4444' }}>*</span></label>
              <input name="facultyName" value={form.facultyName} onChange={handleChange}
                placeholder="Your full name" required />
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>Program outcome (PO's) — select mapped POs</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                {poList.map((po) => (
                  <label key={po.code} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={(form.mappingPOs || []).includes(po.code)}
                      onChange={() => togglePO(po.code)}
                    />
                    <span><strong>{po.code}</strong> — {po.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field">
              <label>General Objective <span style={{ color: '#ef4444' }}>*</span></label>
              <textarea name="generalObjective" value={form.generalObjective}
                onChange={handleChange} rows={3}
                placeholder="What will students understand by the end?" required />
            </div>
            <div className="field">
              <label>Specific Objectives <span style={{ color: '#ef4444' }}>*</span></label>
              <textarea name="specificObjectives" value={form.specificObjectives}
                onChange={handleChange} rows={4}
                placeholder="1. Define SDLC&#10;2. Explain Waterfall model" required />
            </div>
            <div className="field">
              <label>Real-time Example <span style={{ color: '#ef4444' }}>*</span></label>
              <textarea name="realTimeExample" value={form.realTimeExample}
                onChange={handleChange} rows={3}
                placeholder="A practical, real-world application of this topic." required />
            </div>

            {/* Class Activity Schedule */}
            <div className="field" style={{ gridColumn: '1 / -1', marginTop: 8 }}>
              <label style={{ fontSize: '1rem', fontWeight: 600 }}>Class Activity Schedule</label>
              <div style={{ overflowX: 'auto', marginTop: 8 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ background: 'var(--border)', textAlign: 'left' }}>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)', width: '8%' }}>Time</th>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)', width: '18%' }}>Topic/Sub Topic / Teaching Points</th>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)' }}>Teacher Activity</th>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)' }}>Students Activity</th>
                      <th style={{ padding: '8px 6px', border: '1px solid var(--border)', width: '16%' }}>Tools used for Teaching-learning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(form.classActivitySchedule || []).slice(0, 3).map((row, idx) => (
                      <tr key={idx}>
                        <td style={{ border: '1px solid var(--border)', padding: 4, verticalAlign: 'top' }}>
                          <textarea value={row.time} onChange={(e) => updateSchedule(idx, 'time', e.target.value)}
                            rows={2} style={{ width: '100%', minWidth: 60, resize: 'vertical' }} placeholder="Time" />
                        </td>
                        <td style={{ border: '1px solid var(--border)', padding: 4, verticalAlign: 'top' }}>
                          <div style={{ fontWeight: 600, marginBottom: 4, fontSize: '0.8rem' }}>* {ACTIVITY_PHASES[idx]}</div>
                          <textarea value={row.topicTeachingPoints} onChange={(e) => updateSchedule(idx, 'topicTeachingPoints', e.target.value)}
                            rows={2} style={{ width: '100%', resize: 'vertical' }} placeholder="Details (optional)" />
                        </td>
                        <td style={{ border: '1px solid var(--border)', padding: 4, verticalAlign: 'top' }}>
                          <textarea value={row.teacherActivity} onChange={(e) => updateSchedule(idx, 'teacherActivity', e.target.value)}
                            rows={2} style={{ width: '100%', resize: 'vertical' }} placeholder="Teacher activity" />
                        </td>
                        <td style={{ border: '1px solid var(--border)', padding: 4, verticalAlign: 'top' }}>
                          <textarea value={row.studentsActivity} onChange={(e) => updateSchedule(idx, 'studentsActivity', e.target.value)}
                            rows={2} style={{ width: '100%', resize: 'vertical' }} placeholder="Students activity" />
                        </td>
                        <td style={{ border: '1px solid var(--border)', padding: 4, verticalAlign: 'top' }}>
                          <textarea value={row.tools} onChange={(e) => updateSchedule(idx, 'tools', e.target.value)}
                            rows={2} style={{ width: '100%', resize: 'vertical' }} placeholder="Tools" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="field">
              <label>* Homework and assignments</label>
              <textarea name="homeworkAssignments" value={form.homeworkAssignments ?? ''} onChange={handleChange}
                rows={3} placeholder="Homework and assignments" />
            </div>
            <div className="field">
              <label>* Session / Class Outcome (write after completion of class)</label>
              <textarea name="sessionClassOutcome" value={form.sessionClassOutcome ?? ''} onChange={handleChange}
                rows={3} placeholder="Session / Class Outcome" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24 }}>
            <button type="button" className="btn btn--ghost"
              onClick={() => navigate('/dashboard/plans')} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className={`btn btn--primary ${saving ? 'btn--loading' : ''}`} disabled={saving}>
              {saving && <span className="btn-spinner" aria-hidden />}
              {saving ? 'Saving…' : isEdit ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEditPlanPage;