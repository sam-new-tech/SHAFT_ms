import * as authService from '../services/authService.js';
import { success } from '../utils/responses.js';

export async function login(req, res, next) {
  try {
    const data = await authService.login(req.body.email, req.body.password);
    return success(res, data);
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    await authService.logout(req.token, req.jti);
    return success(res, { message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await authService.getMe(req.user.id);
    return success(res, user);
  } catch (err) {
    next(err);
  }
}
