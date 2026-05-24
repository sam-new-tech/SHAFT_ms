import { api } from './client.js';

export const listNotifications = (unread = false) =>
  api(`/notifications${unread ? '?unread=true' : ''}`);
export const markRead = (id) =>
  api(`/notifications/${id}/read`, { method: 'PUT', body: '{}' });
export const markAllRead = () =>
  api('/notifications/read-all', { method: 'PUT', body: '{}' });
