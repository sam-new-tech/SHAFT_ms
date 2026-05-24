import * as notificationService from '../services/notificationService.js';
import { success } from '../utils/responses.js';

export async function list(req, res, next) {
  try {
    const items = await notificationService.listForUser(req.user.id, req.query);
    return success(res, items);
  } catch (err) {
    next(err);
  }
}

export async function markRead(req, res, next) {
  try {
    const result = await notificationService.markRead(req.parsedId, req.user.id);
    return success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function markAllRead(req, res, next) {
  try {
    const result = await notificationService.markAllRead(req.user.id);
    return success(res, result);
  } catch (err) {
    next(err);
  }
}
