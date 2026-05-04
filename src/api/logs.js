import { post } from './client';

export const logUserInApp = (pageName) => {
  return post('/logs/user-page', { pageName });
};