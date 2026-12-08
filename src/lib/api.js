const BASE = (import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const FALLBACK_MESSAGES = {
  400: 'That request was not valid. Please check your input.',
  401: 'Incorrect admin passcode.',
  405: 'That action is not supported.',
  413: 'That upload is too large.',
  502: 'The AI service returned an invalid response. Please try again.',
  503: 'The AI service is busy right now. Please try again shortly.',
};

async function request(path, { method = 'GET', body, admin } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (admin) headers['x-admin-passcode'] = admin;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON body */
  }

  if (!res.ok) {
    throw new ApiError(
      data?.error || FALLBACK_MESSAGES[res.status] || `Request failed (${res.status}).`,
      res.status,
    );
  }
  return data;
}

const qs = (params = {}) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') p.set(k, String(v).trim());
  });
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const api = {
  chat: ({ message, language = 'en', history = [] }) =>
    request('/api/chat', { method: 'POST', body: { message, language, history } }),

  getNotices: ({ category, q } = {}) => request(`/api/notices${qs({ category, q })}`),
  analyzeNotice: ({ text, base64Image, mimeType }) =>
    request('/api/notices?action=analyze', { method: 'POST', body: { text, base64Image, mimeType } }),
  createNotice: (payload, passcode) =>
    request('/api/notices?action=create', { method: 'POST', body: payload, admin: passcode }),

  getTickets: ({ rollNo } = {}, passcode) =>
    request(`/api/tickets${qs({ rollNo })}`, { admin: passcode }),
  createTicket: ({ description, studentName, rollNo }) =>
    request('/api/tickets', { method: 'POST', body: { description, studentName, rollNo } }),
  updateTicket: ({ id, status }, passcode) =>
    request('/api/tickets', { method: 'PATCH', body: { id, status }, admin: passcode }),
};
