import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { lessonPlanAPI } from '../../services/api';

const EMPTY = {
  bsm: '', subject: '', topic: '', date: '',
  facultyName: '', generalObjective: '',
  specificObjectives: '', mappingPOs: '',
  realTimeExample: '',
};

const CreateEditPlanPage = () => {
  const { id } = useParams();       // present on edit
  const isEdit  = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm]       = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  // Load existing plan on edit
  useEffect(() => {
    if (!isEdit) return;
    lessonPlanAPI.getById(id)
      .then((res) => {
        const p = res.data;
        setForm({
          bsm:                p.bsm,
          subject:            p.subject,
          topic:              p.topic,
          date:               p.date?.split('T')[0] ?? '',
          facultyName:        p.facultyName,
          generalObjective:   p.generalObjective,
          specificObjectives: p.specificObjectives,
          mappingPOs:         (p.mappingPOs ?? []).join(', '),
          realTimeExample:    p.realTimeExample,
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    const payload = {
      ...form,
      mappingPOs: form.mappingPOs
        ? form.mappingPOs.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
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
            <div className="field">
              <label>Mapping POs <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(comma-separated)</span></label>
              <input name="mappingPOs" value={form.mappingPOs} onChange={handleChange}
                placeholder="PO1, PO2, PO5" />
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
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24 }}>
            <button type="button" className="btn btn--ghost"
              onClick={() => navigate('/dashboard/plans')}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEditPlanPage;