import { api } from './client.js';

export const listBranches = () => api('/branches');
export const getBranch = (id) => api(`/branches/${id}`);
export const createBranch = (body) =>
  api('/branches', { method: 'POST', body: JSON.stringify(body) });
export const updateBranch = (id, body) =>
  api(`/branches/${id}`, { method: 'PUT', body: JSON.stringify(body) });
