import * as flagRepo from '../repositories/flagRepository.js';
import * as packageRepo from '../repositories/packageRepository.js';
import { applyBranchScope } from '../middleware/branchScope.js';
import { eventBus } from '../events/bus.js';
import { AppError } from '../utils/responses.js';

export async function listUnresolved(user, query) {
  const filters = applyBranchScope(
    { branch_id: query.branch_id ? parseInt(query.branch_id, 10) : undefined },
    user
  );
  return flagRepo.findUnresolved(filters);
}

export async function resolveFlag(id, user) {
  const flag = await flagRepo.findById(id);
  if (!flag || flag.is_resolved) throw new AppError('Flag not found', 404);
  const pkg = await packageRepo.findById(flag.package_id);
  if (!pkg) throw new AppError('Flag not found', 404);
  if (user.role === 'supervisor' && pkg.branch_id !== user.branch_id) {
    throw new AppError('Flag not found', 404);
  }
  const resolved = await flagRepo.resolve(id, user.id);
  eventBus.emit('flag.resolved', { flag: resolved, resolvedBy: user });
  return resolved;
}
