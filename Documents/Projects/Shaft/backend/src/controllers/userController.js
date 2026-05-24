import * as userService from '../services/userService.js';
import { success } from '../utils/responses.js';

export async function list(req, res, next) {
  try {
    const users = await userService.listUsers(req.user, req.query);
    return success(res, users);
  } catch (err) {
    next(err);
  }
}

export async function get(req, res, next) {
  try {
    const user = await userService.getUser(req.parsedId, req.user);
    return success(res, user);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const user = await userService.createUser(req.body, req.user);
    return success(res, user, 201);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const user = await userService.updateUser(req.parsedId, req.body, req.user);
    return success(res, user);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const user = await userService.deactivateUser(req.parsedId);
    return success(res, user);
  } catch (err) {
    next(err);
  }
}
