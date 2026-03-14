import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/api';

const EMPTY_FORM = { firstName: '', lastName: '', email: '', password: '' };

const UsersPage = () => {
  const { user } = useAuth();
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [saving, setSaving]     = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const targetRole = user.role === 'HOD' ? 'Teacher' : 'HOD';

  const load = async () => {
    setLoading(true);
    try {
      const r = await userAPI.getAll();
      setUsers(r.data ?? []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setFormError('');
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (user.role === 'HOD') {
        await userAPI.createTeacher(form);
      } else {
        await userAPI.createHOD(form);
      }
      setFormSuccess(`${targetRole} account created!`);
      setForm(EMPTY_FORM);
      await load();
      setTimeout(() => {
        setShowModal(false);
        setFormSuccess('');
      }, 1200);
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await userAPI.delete(id);
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setDeletingId(null);
    }
  };

  const ROLE_COLOR = { Teacher: '#10b981', HOD: '#f59e0b', Principal: '#6366f1' };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">
            {user.role === 'HOD' ? 'Manage teacher accounts.' : 'Manage HOD and teacher accounts.'}
          </p>
        </div>
        <button className="btn btn--primary" onClick={() => { setShowModal(true); setFormError(''); setFormSuccess(''); }}>
          + Add {targetRole}
        </button>
      </div>

      {loading ? (
        <div className="page-loader"><div className="spin" /></div>
      ) : error ? (
        <div className="alert alert--error">{error}</div>
      ) : (
        <div className="card">
          {users.length === 0 ? (
            <div className="empty-state">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8z" />
              </svg>
              <p>No users found.</p>
            </div>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Name</th><th>Email</th><th>Role</th><th>Created</th>
                    {user.role === 'Principal' && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 500 }}>{u.firstName} {u.lastName}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{u.email}</td>
                      <td>
                        <span style={{
                          background: ROLE_COLOR[u.role] + '22',
                          color: ROLE_COLOR[u.role],
                          padding: '3px 10px', borderRadius: 20,
                          fontSize: '0.72rem', fontWeight: 600,
                          textTransform: 'uppercase', letterSpacing: '0.04em'
                        }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      {user.role === 'Principal' && (
                        <td>
                          {u.role !== 'Principal' && (
                            <button
                              className="btn btn--danger btn--sm"
                              disabled={deletingId === u._id}
                              onClick={() => handleDelete(u._id, `${u.firstName} ${u.lastName}`)}
                            >
                              {deletingId === u._id ? '…' : 'Delete'}
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create user modal — portaled to body so backdrop always covers viewport */}
      {showModal && createPortal(
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Create {targetRole} Account</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {formError   && <div className="alert alert--error">{formError}</div>}
                {formSuccess && <div className="alert alert--success">{formSuccess}</div>}
                <div className="form-grid" style={{ marginBottom: 14 }}>
                  <div className="field">
                    <label>First Name</label>
                    <input name="firstName" value={form.firstName} onChange={handleChange} required placeholder="First name" />
                  </div>
                  <div className="field">
                    <label>Last Name</label>
                    <input name="lastName" value={form.lastName} onChange={handleChange} required placeholder="Last name" />
                  </div>
                </div>
                <div className="field" style={{ marginBottom: 14 }}>
                  <label>Email</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="email@school.edu" />
                </div>
                <div className="field">
                  <label>Password</label>
                  <input name="password" type="password" value={form.password} onChange={handleChange} required placeholder="Minimum 6 characters" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn--ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? 'Creating…' : `Create ${targetRole}`}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default UsersPage;