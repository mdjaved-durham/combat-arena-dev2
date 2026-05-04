import { getStoredToken, API_BASE_URL } from './client';

export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const token = getStoredToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const response = await fetch(`${API_BASE_URL}/uploads`, {
    method: 'POST',
    headers,
    body: formData,
    credentials: 'include',
  });

  if (!response.ok) {
    const text = await response.text();
    const error = new Error(text || 'Upload failed');
    error.status = response.status;
    throw error;
  }

  return response.json();
};