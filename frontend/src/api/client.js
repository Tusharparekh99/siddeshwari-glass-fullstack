const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const TOKEN_KEY = 'siddeshwari_admin_jwt';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch (e) {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
}

async function request(path, { method = 'GET', body, auth = false, retry = 1 } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getStoredToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch (networkErr) {
    if (retry > 0 && (method === 'GET' || path.startsWith('/api/auth/'))) {
      await new Promise((resolve) => setTimeout(resolve, 2500));
      return request(path, { method, body, auth, retry: retry - 1 });
    }
    const err = new Error('Cannot reach backend server right now. If Render just restarted or is waking up (free tier takes ~50s), wait a moment and try again.');
    err.status = 0;
    err.cause = networkErr;
    throw err;
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = { raw: text };
  }

  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  getPublicBootstrap: () => request('/api/public/bootstrap'),
  submitEnquiry: (payload) => request('/api/public/enquiries', { method: 'POST', body: payload }),

  login: (identifier, password) => request('/api/auth/login', { method: 'POST', body: { identifier, password } }),
  verifyAuth: () => request('/api/auth/verify', { auth: true }),
  forgotPassword: (identifier) => request('/api/auth/forgot-password', { method: 'POST', body: { identifier } }),
  resetPassword: (identifier, otp, newPassword) =>
    request('/api/auth/reset-password', { method: 'POST', body: { identifier, otp, newPassword } }),

  getMyAdminProfile: () => request('/api/admin/account/me', { auth: true }),
  updateMyCredentials: (payload) => request('/api/admin/account/credentials', { method: 'PUT', body: payload, auth: true }),

  getAdminBootstrap: () => request('/api/admin/bootstrap', { auth: true }),

  createProduct: (prod) => request('/api/admin/products', { method: 'POST', body: prod, auth: true }),
  updateProduct: (id, prod) => request(`/api/admin/products/${encodeURIComponent(id)}`, { method: 'PUT', body: prod, auth: true }),
  toggleProductStatus: (id) => request(`/api/admin/products/${encodeURIComponent(id)}/status`, { method: 'PATCH', auth: true }),
  deleteProduct: (id) => request(`/api/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),

  createProject: (prj) => request('/api/admin/projects', { method: 'POST', body: prj, auth: true }),
  updateProject: (id, prj) => request(`/api/admin/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: prj, auth: true }),
  updateProjectStatus: (id, status) => request(`/api/admin/projects/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status }, auth: true }),
  toggleProjectFeatured: (id) => request(`/api/admin/projects/${encodeURIComponent(id)}/featured`, { method: 'PATCH', auth: true }),
  toggleProjectPublished: (id) => request(`/api/admin/projects/${encodeURIComponent(id)}/published`, { method: 'PATCH', auth: true }),
  moveProjectOrder: (id, delta) => request(`/api/admin/projects/${encodeURIComponent(id)}/reorder`, { method: 'PATCH', body: { delta }, auth: true }),
  deleteProject: (id) => request(`/api/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),

  updateCategories: (payload) => request('/api/admin/categories', { method: 'PUT', body: payload, auth: true }),

  createCustomer: (cust) => request('/api/admin/customers', { method: 'POST', body: cust, auth: true }),
  updateCustomer: (id, cust) => request(`/api/admin/customers/${encodeURIComponent(id)}`, { method: 'PUT', body: cust, auth: true }),
  addCustomerNote: (id, text, author = 'Owner') => request(`/api/admin/customers/${encodeURIComponent(id)}/notes`, { method: 'POST', body: { text, author }, auth: true }),
  deleteCustomer: (id) => request(`/api/admin/customers/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),
  deleteEnquiry: (id) => request(`/api/admin/enquiries/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),

  createQuotation: (q) => request('/api/admin/quotations', { method: 'POST', body: q, auth: true }),
  updateQuotation: (id, q) => request(`/api/admin/quotations/${encodeURIComponent(id)}`, { method: 'PUT', body: q, auth: true }),
  deleteDraftQuotation: (id) => request(`/api/admin/quotations/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),
  convertQuotationToInvoice: (id) => request(`/api/admin/quotations/${encodeURIComponent(id)}/convert`, { method: 'POST', auth: true }),

  updateInvoice: (id, inv) => request(`/api/admin/invoices/${encodeURIComponent(id)}`, { method: 'PUT', body: inv, auth: true }),
  recordPayment: (pay) => request('/api/admin/payments', { method: 'POST', body: pay, auth: true }),

  updateSettings: (settings) => request('/api/admin/settings', { method: 'PUT', body: settings, auth: true }),
  flushBusinessData: () => request('/api/admin/flush-business-data', { method: 'DELETE', auth: true })
};
