import { get } from './client';

export const list = (sort, limit) => {
  const params = {};
  if (sort) params.sort = sort;
  if (limit != null) params.limit = limit;
  return get('/products', { params });
};