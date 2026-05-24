import { api } from './client.js';

export const getDailyReports = (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return api(`/reports/daily${q ? `?${q}` : ''}`);
};

export const getWeeklyReports = (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return api(`/reports/weekly${q ? `?${q}` : ''}`);
};
