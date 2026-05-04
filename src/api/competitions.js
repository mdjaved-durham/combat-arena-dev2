import { get, post, patch, del } from './client';

export const list = (sort, limit) => {
  const params = {};
  if (sort) params.sort = sort;
  if (limit != null) params.limit = limit;
  return get('/competitions', { params });
};

export const filter = (query = {}, sort, limit) => {
  const params = { ...query };
  if (sort) params.sort = sort;
  if (limit != null) params.limit = limit;
  return get('/competitions', { params });
};

export const getCompetition = (id) => {
  return get(`/competitions/${id}`);
};

export const createCompetition = (data) => {
  return post('/competitions', data);
};

export const updateCompetition = (id, data) => {
  return patch(`/competitions/${id}`, data);
};

export const deleteCompetition = (id) => {
  return del(`/competitions/${id}`);
};