import { api } from './client.js';

export const createHandoff = (body) =>
  api('/handoffs', { method: 'POST', body: JSON.stringify(body) });
export const getHandoffsByPackage = (packageId) =>
  api(`/handoffs/package/${packageId}`);
