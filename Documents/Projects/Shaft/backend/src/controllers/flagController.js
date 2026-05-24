import * as flagService from '../services/flagService.js';
import { success } from '../utils/responses.js';

export async function list(req, res, next) {
  try {
    const flags = await flagService.listUnresolved(req.user, req.query);
    return success(res, flags);
  } catch (err) {
    next(err);
  }
}

export async function resolve(req, res, next) {
  try {
    const flag = await flagService.resolveFlag(req.parsedId, req.user);
    return success(res, flag);
  } catch (err) {
    next(err);
  }
}
