import { get, post, patch } from './client';

export const list = (sort, limit) => {
  const params = {};
  if (sort) params.sort = sort;
  if (limit != null) params.limit = limit;
  return get('/fighters', { params });
};

export const filter = (query = {}, sort, limit) => {
  const params = { ...query };
  if (sort) params.sort = sort;
  if (limit != null) params.limit = limit;
  return get('/fighters', { params });
};

export const getFighter = (id) => {
  return get(`/fighters/${id}`);
};

export const createFighter = (data) => {
  return post('/fighters', data);
};

export const updateFighter = (id, data) => {
  return patch(`/fighters/${id}`, data);
};