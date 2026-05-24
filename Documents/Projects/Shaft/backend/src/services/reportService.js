import * as reportRepo from '../repositories/reportRepository.js';
import { AppError } from '../utils/responses.js';

export async function getDailyReports(query) {
  const filters = {};
  if (query.branch_id) filters.branch_id = parseInt(query.branch_id, 10);
  if (query.date) filters.date = query.date;
  if (query.from) filters.from_date = query.from;
  if (query.to) filters.to_date = query.to;
  return reportRepo.getLiveDailyStats(filters);
}

export async function getWeeklyReports(query) {
  const to = query.to || new Date().toISOString().slice(0, 10);
  const fromDate = new Date(to);
  fromDate.setDate(fromDate.getDate() - 6);
  const from = query.from || fromDate.toISOString().slice(0, 10);
  const branchId = query.branch_id ? parseInt(query.branch_id, 10) : null;
  return reportRepo.getLiveWeeklyStats(from, to, branchId);
}
