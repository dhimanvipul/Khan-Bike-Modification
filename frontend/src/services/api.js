const DEFAULT_PRODUCTION_BACKEND_URL = 'https://backend-gilt-rho-22.vercel.app';

const normalizeBackendOrigin = (rawUrl) => {
  const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return trimmed.endsWith('/api') ? trimmed.slice(0, -4) : trimmed;
};

const envOrigin = normalizeBackendOrigin(process.env.REACT_APP_API_URL);

export const BACKEND_ORIGIN =
  envOrigin ||
  (process.env.NODE_ENV === 'production' ? DEFAULT_PRODUCTION_BACKEND_URL : '');

export const API_BASE = BACKEND_ORIGIN ? `${BACKEND_ORIGIN}/api` : '/api';

export const buildApiUrl = (endpoint = '') => {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE}${normalizedEndpoint}`;
};

export const getAuthToken = () => {
  return localStorage.getItem('kbm_admin_token') || null;
};

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('kbm_admin_token', token);
  } else {
    localStorage.removeItem('kbm_admin_token');
  }
};

export const getCustomerToken = () => {
  return localStorage.getItem('kbm_customer_token') || null;
};

export const setCustomerToken = (token) => {
  if (token) {
    localStorage.setItem('kbm_customer_token', token);
  } else {
    localStorage.removeItem('kbm_customer_token');
  }
};

export async function request(endpoint, options = {}) {
  const url = buildApiUrl(endpoint);
  const token = getAuthToken();
  const customerToken = getCustomerToken();

  const headers = {
    ...options.headers
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (customerToken) {
    headers['x-customer-token'] = customerToken;
  }

  const config = {
    ...options,
    headers
  };

  const res = await fetch(url, config);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || `Request failed with status ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body) =>
    request(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body)
    }),
  put: (endpoint, body) =>
    request(endpoint, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body)
    }),
  patch: (endpoint, body) =>
    request(endpoint, {
      method: 'PATCH',
      body: body instanceof FormData ? body : JSON.stringify(body)
    }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' })
};

export default api;
