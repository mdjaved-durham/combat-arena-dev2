import { post } from './client';

export const trackInvite = (token) => {
  return post('/invite/track', { token }, { requireAuth: false });
};

export const sendInvite = (data) => {
  return post('/invite/send', data);
};