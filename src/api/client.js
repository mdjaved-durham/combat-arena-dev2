export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const getStoredToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth_token') || localStorage.getItem('access_token');
};

const buildUrl = (path, params = {}) => {
  const url = new URL(path, API_BASE_URL);
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.append(key, value);
    }
  });
  return url.toString();
};

const parseJsonSafe = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const callApi = async (
  path,
  { method = 'GET', body = null, params = null, headers = {}, requireAuth = true } = {}
) => {
  const url = buildUrl(path, params);

  const defaultHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...headers,
  };

  const token = getStoredToken();
  if (requireAuth && token) {
    defaultHeaders.Authorization = `Bearer ${token}`;
  }

  const options = {
    method,
    headers: defaultHeaders,
    credentials: 'include',
  };

  if (body != null && method !== 'GET' && method !== 'HEAD') {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const data = await parseJsonSafe(response);

  if (!response.ok) {
    const error = new Error(data?.message || response.statusText || 'API request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};

export const get = (path, options = {}) => callApi(path, { ...options, method: 'GET' });
export const post = (path, body, options = {}) => callApi(path, { ...options, method: 'POST', body });
export const put = (path, body, options = {}) => callApi(path, { ...options, method: 'PUT', body });
export const patch = (path, body, options = {}) => callApi(path, { ...options, method: 'PATCH', body });
export const del = (path, options = {}) => callApi(path, { ...options, method: 'DELETE' });

export const setAuthToken = (token) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('auth_token', token);
};

export const clearAuthToken = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('auth_token');
  localStorage.removeItem('access_token');
};