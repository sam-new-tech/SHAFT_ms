import * as branchService from '../services/branchService.js';
import { success } from '../utils/responses.js';

export async function list(req, res, next) {
  try {
    const branches = await branchService.listBranches();
    return success(res, branches);
  } catch (err) {
    next(err);
  }
}

export async function get(req, res, next) {
  try {
    const branch = await branchService.getBranch(req.parsedId, req.user);
    return success(res, branch);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const branch = await branchService.createBranch(req.body);
    return success(res, branch, 201);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const branch = await branchService.updateBranch(req.parsedId, req.body);
    return success(res, branch);
  } catch (err) {
    next(err);
  }
}
