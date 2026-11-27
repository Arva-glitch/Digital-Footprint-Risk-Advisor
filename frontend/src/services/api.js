// Thin wrapper around fetch for the Flask REST API.
// Requests go to /api (proxied to Flask by Vite) and include the session cookie.
const BASE = import.meta.env.VITE_API_BASE || '/api';

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Make sure the Flask backend is running on port 5000.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status, data.fields);
  return data;
}

export const api = {
  register: (payload) => request('/register', { method: 'POST', body: payload }),
  login: (payload) => request('/login', { method: 'POST', body: payload }),
  logout: () => request('/logout', { method: 'POST' }),
  me: () => request('/me'),
  dashboard: () => request('/dashboard'),
  questions: () => request('/assessment/questions'),
  submitAssessment: (answers) => request('/assessment', { method: 'POST', body: { answers } }),
  history: () => request('/assessment/history'),
  assessment: (id) => request(`/assessment/${id}`),
  knowledgeBase: () => request('/knowledge-base'),

  async downloadReport(id) {
    let res;
    try {
      res = await fetch(`${BASE}/report/${id}`, { credentials: 'include' });
    } catch {
      throw new ApiError('Cannot reach the server.', 0);
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new ApiError(data.error || 'Could not generate the report.', res.status);
    }
    const blob = await res.blob();
    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="?([^";]+)"?/);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = match ? match[1] : `digital-footprint-report-${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};
