import api from './api';

export const trancheService = {
  getAll: () => api.get('/tranches'),
  getById: (id) => api.get(`/tranches/${id}`),
  create: (data) => api.post('/tranches', data),
  update: (id, data) => api.put(`/tranches/${id}`, data),
  delete: (id) => api.delete(`/tranches/${id}`),
};