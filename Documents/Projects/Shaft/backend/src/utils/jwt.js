import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env.js';

export function signToken(payload) {
  const jti = uuidv4();
  const token = jwt.sign(
    { ...payload, jti },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN, algorithm: 'HS256' }
  );
  return { token, jti };
}

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
}

export function getTokenExpiry(token) {
  const decoded = jwt.decode(token);
  if (!decoded?.exp) return new Date(Date.now() + 8 * 60 * 60 * 1000);
  return new Date(decoded.exp * 1000);
}
