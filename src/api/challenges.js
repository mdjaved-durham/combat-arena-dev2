import { get, post, patch } from './client';

export const list = (sort, limit) => {
  const params = {};
  if (sort) params.sort = sort;
  if (limit != null) params.limit = limit;
  return get('/challenges', { params });
};

export const filter = (query = {}, sort, limit) => {
  const params = { ...query };
  if (sort) params.sort = sort;
  if (limit != null) params.limit = limit;
  return get('/challenges', { params });
};

export const createChallenge = (data) => {
  return post('/challenges', data);
};

export const updateChallenge = (id, data) => {
  return patch(`/challenges/${id}`, data);
};