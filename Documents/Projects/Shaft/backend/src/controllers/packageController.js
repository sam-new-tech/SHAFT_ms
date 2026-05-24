import * as packageService from '../services/packageService.js';
import { success } from '../utils/responses.js';

export async function list(req, res, next) {
  try {
    const packages = await packageService.listPackages(req.user, req.query);
    return success(res, packages);
  } catch (err) {
    next(err);
  }
}

export async function get(req, res, next) {
  try {
    const pkg = await packageService.getPackage(req.parsedId, req.user);
    return success(res, pkg);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const pkg = await packageService.createPackage(req.body, req.user);
    return success(res, pkg, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const pkg = await packageService.updateStatus(
      req.parsedId,
      req.body.status,
      req.body.notes,
      req.user
    );
    return success(res, pkg);
  } catch (err) {
    next(err);
  }
}

export async function logs(req, res, next) {
  try {
    const data = await packageService.getPackageLogs(req.parsedId, req.user);
    return success(res, data);
  } catch (err) {
    next(err);
  }
}
