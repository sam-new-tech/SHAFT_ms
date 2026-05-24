import * as userRepo from '../repositories/userRepository.js';
import * as branchRepo from '../repositories/branchRepository.js';
import { hashPassword, validatePasswordStrength } from '../utils/password.js';
import { AppError } from '../utils/responses.js';
import { eventBus } from '../events/bus.js';

const ALLOWED_ROLES = ['driver', 'supervisor', 'manager'];

export async function listUsers(user, query = {}) {
  const filters = {};

  if (user.role === 'driver') {
    if (query.role !== 'driver') {
      throw new AppError('Forbidden', 403);
    }
    filters.role = 'driver';
    filters.branch_id = user.branch_id;
  } else if (user.role === 'supervisor') {
    filters.branch_id = user.branch_id;
    if (query.role) filters.role = query.role;
  } else if (user.role === 'manager') {
    if (query.role) filters.role = query.role;
    if (query.branch_id) filters.branch_id = parseInt(query.branch_id, 10);
  }

  const users = await userRepo.findAll(filters);
  return users.map(userRepo.sanitizeUser);
}

export async function getUser(id, requester) {
  const target = await userRepo.findById(id);
  if (!target) throw new AppError('User not found', 404);
  if (requester.role === 'supervisor' && target.branch_id !== requester.branch_id) {
    throw new AppError('Forbidden', 403);
  }
  return userRepo.sanitizeUser(target);
}

export async function createUser(data, createdBy) {
  if (!ALLOWED_ROLES.includes(data.role)) {
    throw new AppError('Invalid role', 400);
  }
  const branch = await branchRepo.findById(data.branch_id);
  if (!branch) throw new AppError('Branch not found', 404);
  const pwdError = validatePasswordStrength(data.password);
  if (pwdError) throw new AppError(pwdError, 400);
  const existing = await userRepo.findByEmail(data.email);
  if (existing) throw new AppError('Email already in use', 409);
  const password_hash = await hashPassword(data.password);
  const user = await userRepo.create({
    branch_id: data.branch_id,
    role: data.role,
    full_name: data.full_name,
    email: data.email,
    password_hash,
  });
  eventBus.emit('user.created', { user, createdBy });
  return userRepo.sanitizeUser(user);
}

export async function updateUser(id, data, requester) {
  const target = await userRepo.findById(id);
  if (!target) throw new AppError('User not found', 404);
  if (data.role && !ALLOWED_ROLES.includes(data.role)) {
    throw new AppError('Invalid role', 400);
  }
  if (data.branch_id) {
    const branch = await branchRepo.findById(data.branch_id);
    if (!branch) throw new AppError('Branch not found', 404);
  }
  if (data.email && data.email.toLowerCase() !== target.email) {
    const existing = await userRepo.findByEmail(data.email);
    if (existing) throw new AppError('Email already in use', 409);
  }
  if (data.password) {
    const pwdError = validatePasswordStrength(data.password);
    if (pwdError) throw new AppError(pwdError, 400);
    data.password_hash = await hashPassword(data.password);
    delete data.password;
  }
  const updated = await userRepo.update(id, data);
  return userRepo.sanitizeUser(updated);
}

export async function deactivateUser(id) {
  const target = await userRepo.findById(id);
  if (!target) throw new AppError('User not found', 404);
  const updated = await userRepo.update(id, { is_active: false });
  return userRepo.sanitizeUser(updated);
}
