// Base API configuration
const BASE_URL = 'http://localhost:5000/api';

/**
 * Generic request handler with auth token support.
 * Guards against HTML error pages being parsed as JSON.
 */
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  // If the server returns an HTML page (e.g. 404 nginx page), don't JSON.parse it
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      `Server error ${response.status}: ${response.statusText || 'Unexpected non-JSON response'}`
    );
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

// ─── Auth APIs ────────────────────────────────────────────────────────────────

export const authAPI = {
  login: (credentials) =>
    request('/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
};

// ─── User APIs ────────────────────────────────────────────────────────────────

export const userAPI = {
  getAll: () => request('/users'),
  getById: (id) => request(`/users/${id}`),
  update: (id, data) =>
    request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/users/${id}`, { method: 'DELETE' }),
  createTeacher: (data) =>
    request('/users/create-teacher', { method: 'POST', body: JSON.stringify(data) }),
  createHOD: (data) =>
    request('/users/create-hod', { method: 'POST', body: JSON.stringify(data) }),
};

// ─── Lesson Plan APIs ─────────────────────────────────────────────────────────

export const lessonPlanAPI = {
  create: (data) =>
    request('/lesson-plans', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) =>
    request(`/lesson-plans/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Teacher: fetch only their own plans
  getOwn: () => request('/lesson-plans/my'),

  // HOD / Principal: no root GET /lesson-plans exists in the backend —
  // use the search endpoint with no filters to retrieve all plans
  getAll: () => request('/lesson-plans/search'),

  getById: (id) => request(`/lesson-plans/${id}`),
  getProgramOutcomes: () => request('/lesson-plans/program-outcomes'),
  search: (params) =>
    request(`/lesson-plans/search?${new URLSearchParams(params)}`),
  submit: (id) =>
    request(`/lesson-plans/${id}/submit`, { method: 'PATCH' }),
  approve: (id) =>
    request(`/lesson-plans/${id}/approve`, { method: 'PATCH' }),
  reject: (id, reason) =>
    request(`/lesson-plans/${id}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    }),
  print: (id) => request(`/lesson-plans/${id}/print`),
};

export default request;