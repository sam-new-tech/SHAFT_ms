import * as handoffService from '../services/handoffService.js';
import { success } from '../utils/responses.js';

export async function create(req, res, next) {
  try {
    const handoff = await handoffService.createHandoff(req.body, req.user);
    return success(res, handoff, 201);
  } catch (err) {
    next(err);
  }
}

export async function listByPackage(req, res, next) {
  try {
    const packageId = parseInt(req.params.package_id, 10);
    const handoffs = await handoffService.getHandoffsByPackage(packageId, req.user);
    return success(res, handoffs);
  } catch (err) {
    next(err);
  }
}
