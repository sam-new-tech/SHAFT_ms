import { verifyToken } from '../utils/jwt.js';
import { hashToken } from '../utils/hashToken.js';
import { error } from '../utils/responses.js';
import * as tokenRepo from '../repositories/tokenRepository.js';
import * as userRepo from '../repositories/userRepository.js';

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return error(res, 'Unauthorized access', 401);
    }

    const token = header.slice(7);
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      return error(res, 'Unauthorized access', 401);
    }

    const tokenHash = hashToken(token);
    const blocked = await tokenRepo.isBlocked(tokenHash, decoded.jti);
    if (blocked) {
      return error(res, 'Unauthorized access', 401);
    }

    const user = await userRepo.findByIdWithRole(decoded.id);
    if (!user || !user.is_active) {
      return error(res, 'Unauthorized access', 401);
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      branch_id: user.branch_id,
      full_name: user.full_name,
    };
    req.token = token;
    req.tokenHash = tokenHash;
    req.jti = decoded.jti;
    next();
  } catch (err) {
    next(err);
  }
}
