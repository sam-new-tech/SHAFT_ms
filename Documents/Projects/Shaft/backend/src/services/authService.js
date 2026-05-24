import * as userRepo from '../repositories/userRepository.js';
import * as tokenRepo from '../repositories/tokenRepository.js';
import { comparePassword } from '../utils/password.js';
import { signToken, getTokenExpiry } from '../utils/jwt.js';
import { hashToken } from '../utils/hashToken.js';
import { AppError } from '../utils/responses.js';

export async function login(email, password) {
  const user = await userRepo.findByEmail(email);
  if (!user || !user.is_active) {
    throw new AppError('Invalid credentials', 401);
  }
  const valid = await comparePassword(password, user.password_hash);
  if (!valid) {
    throw new AppError('Invalid credentials', 401);
  }
  const { token } = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
    branch_id: user.branch_id,
  });
  return {
    token,
    user: userRepo.sanitizeUser(user),
  };
}

export async function logout(token, jti) {
  const tokenHash = hashToken(token);
  const expiresAt = getTokenExpiry(token);
  await tokenRepo.addToBlocklist(tokenHash, jti, expiresAt);
}

export async function getMe(userId) {
  const user = await userRepo.findByIdWithRole(userId);
  if (!user) throw new AppError('User not found', 404);
  return userRepo.sanitizeUser(user);
}
