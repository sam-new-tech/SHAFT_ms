import { api } from './client.js';

export const listPackages = (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return api(`/packages${q ? `?${q}` : ''}`);
};

export const getPackage = (id) => api(`/packages/${id}`);
export const createPackage = (body) =>
  api('/packages', { method: 'POST', body: JSON.stringify(body) });
export const updateStatus = (id, body) =>
  api(`/packages/${id}/status`, { method: 'PUT', body: JSON.stringify(body) });
export const getPackageLogs = (id) => api(`/packages/${id}/logs`);
