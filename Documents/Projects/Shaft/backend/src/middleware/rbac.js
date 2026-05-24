import { error } from '../utils/responses.js';

export function rbac(...allowedRoles) {
  const flat = allowedRoles.flat();
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 'Unauthorized access', 401);
    }
    if (!flat.includes(req.user.role)) {
      return error(res, 'Forbidden', 403);
    }
    next();
  };
}
