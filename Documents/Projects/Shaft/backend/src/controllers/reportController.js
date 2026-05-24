import * as reportService from '../services/reportService.js';
import { success } from '../utils/responses.js';

export async function daily(req, res, next) {
  try {
    const reports = await reportService.getDailyReports(req.query);
    return success(res, reports);
  } catch (err) {
    next(err);
  }
}

export async function weekly(req, res, next) {
  try {
    const reports = await reportService.getWeeklyReports(req.query);
    return success(res, reports);
  } catch (err) {
    next(err);
  }
}
