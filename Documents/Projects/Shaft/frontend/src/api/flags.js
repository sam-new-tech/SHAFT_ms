import { api } from './client.js';

export const listFlags = () => api('/flags');
export const resolveFlag = (id) =>
  api(`/flags/${id}/resolve`, { method: 'PUT', body: '{}' });
