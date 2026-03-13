import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { lessonPlanAPI } from '../../services/api';

const STATUSES = ['', 'draft', 'submitted', 'approved', 'rejected'];

const SearchPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({ subject: '', topic: '', bsm: '', status: '' });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((p) => ({ ...p, [name]: value }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Build only non-empty params
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v.trim() !== '')
    );

    try {
      const r = await lessonPlanAPI.search(params);
      setResults(r.data ?? []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFilters({ subject: '', topic: '', bsm: '', status: '' });
    setResults(null);
    setError('');
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Search Lesson Plans</h1>
        <p className="page-subtitle">
          {user.role === 'Teacher'
            ? 'Search within your own lesson plans.'
            : 'Search all lesson plans across teachers.'}
        </p>
      </div>

      {/* Filter card */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <form onSubmit={handleSearch}>
          <div className="form-grid" style={{ marginBottom: 16 }}>
            <div className="field">
              <label>Subject</label>
              <input name="subject" value={filters.subject} onChange={handleChange} placeholder="e.g. Software Engineering" />
            </div>
            <div className="field">
              <label>Topic</label>
              <input name="topic" value={filters.topic} onChange={handleChange} placeholder="e.g. SDLC" />
            </div>
            <div className="field">
              <label>BSM</label>
              <input name="bsm" value={filters.bsm} onChange={handleChange} placeholder="e.g. CO6K-A" />
            </div>
            <div className="field">
              <label>Status</label>
              <select name="status" value={filters.status} onChange={handleChange}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s === '' ? 'All statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? 'Searching…' : '🔍 Search'}
            </button>
            {results !== null && (
              <button type="button" className="btn btn--ghost" onClick={handleClear}>
                Clear
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Results */}
      {error && <div className="alert alert--error">{error}</div>}

      {results !== null && (
        <div className="card">
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
              Results
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {results.length} plan{results.length !== 1 ? 's' : ''} found
            </span>
          </div>

          {results.length === 0 ? (
            <div className="empty-state">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
              <p>No plans matched your filters.</p>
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
                    <th>View</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((p) => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 500 }}>{p.subject}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{p.topic}</td>
                      <td><code style={{ fontSize: '0.78rem', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{p.bsm}</code></td>
                      {user.role !== 'Teacher' && (
                        <td style={{ fontSize: '0.85rem' }}>{p.createdBy?.firstName} {p.createdBy?.lastName}</td>
                      )}
                      <td><span className={`badge badge--${p.status}`}>{p.status}</span></td>
                      <td>
                        <button className="btn btn--ghost btn--sm" onClick={() => navigate(`/dashboard/plans/${p._id}`)}>
                          View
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

export default SearchPage;