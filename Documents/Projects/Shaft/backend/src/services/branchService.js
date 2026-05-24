import * as branchRepo from '../repositories/branchRepository.js';
import { AppError } from '../utils/responses.js';

export async function listBranches() {
  return branchRepo.findAll();
}

export async function getBranch(id, requester = null) {
  const branch = await branchRepo.findById(id);
  if (!branch) throw new AppError('Branch not found', 404);
  if (requester?.role === 'supervisor' && branch.id !== requester.branch_id) {
    throw new AppError('Branch not found', 404);
  }
  return branch;
}

export async function createBranch(data) {
  if (!data.name?.trim() || !data.location?.trim()) {
    throw new AppError('Name and location are required', 400);
  }
  return branchRepo.create({ name: data.name.trim(), location: data.location.trim() });
}

export async function updateBranch(id, data) {
  const branch = await branchRepo.findById(id);
  if (!branch) throw new AppError('Branch not found', 404);
  const updates = {};
  if (data.name !== undefined) updates.name = data.name.trim();
  if (data.location !== undefined) updates.location = data.location.trim();
  return branchRepo.update(id, updates);
}
