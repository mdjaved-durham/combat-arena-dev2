import { get, post, setAuthToken, clearAuthToken } from './client';

const AUTH_LOGIN_URL = import.meta.env.VITE_AUTH_LOGIN_URL || null;

export const me = () => {
  return get('/auth/me', { requireAuth: true });
};

export const loginRedirect = (returnUrl = window.location.href) => {
  const loginUrl = AUTH_LOGIN_URL
    ? `${AUTH_LOGIN_URL}?returnUrl=${encodeURIComponent(returnUrl)}`
    : `/auth/login?returnUrl=${encodeURIComponent(returnUrl)}`;

  window.location.href = loginUrl;
};

export const logout = async (returnUrl) => {
  await post('/auth/logout', null, { requireAuth: true });
  clearAuthToken();
  if (returnUrl) {
    window.location.href = returnUrl;
  }
};

export const setToken = (token) => {
  setAuthToken(token);
};

export const clearToken = () => {
  clearAuthToken();
};

export const getPublicSettings = (appId) => {
  return get(`/apps/public-settings/by-id/${appId}`, { requireAuth: false });
};