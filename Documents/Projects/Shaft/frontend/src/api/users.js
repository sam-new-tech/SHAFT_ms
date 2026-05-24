import { api } from './client.js';

export const listUsers = (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return api(`/users${q ? `?${q}` : ''}`);
};

export const getUser = (id) => api(`/users/${id}`);
export const createUser = (body) =>
  api('/users', { method: 'POST', body: JSON.stringify(body) });
export const updateUser = (id, body) =>
  api(`/users/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deactivateUser = (id) =>
  api(`/users/${id}`, { method: 'DELETE' });

export const listBranchDrivers = () => listUsers({ role: 'driver' });
