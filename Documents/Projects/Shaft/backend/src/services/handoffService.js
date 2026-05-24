import * as packageRepo from '../repositories/packageRepository.js';
import * as handoffRepo from '../repositories/handoffRepository.js';
import * as userRepo from '../repositories/userRepository.js';
import { withTransaction } from '../config/db.js';
import { eventBus } from '../events/bus.js';
import { AppError } from '../utils/responses.js';
import { applyBranchScope } from '../middleware/branchScope.js';

export async function createHandoff(data, user) {
  if (user.role !== 'driver') throw new AppError('Forbidden', 403);

  const result = await withTransaction(async (conn) => {
    const pkg = await packageRepo.lockById(data.package_id, conn);
    if (!pkg) throw new AppError('Package not found', 404);
    if (pkg.assigned_driver !== user.id) {
      throw new AppError('Package is not assigned to you', 403);
    }

    const toDriver = await userRepo.findActiveDriver(data.to_driver_id, pkg.branch_id);
    if (!toDriver) throw new AppError('Invalid target driver', 400);
    if (toDriver.id === user.id) throw new AppError('Cannot hand off to yourself', 400);

    const handoff = await handoffRepo.create(
      {
        package_id: data.package_id,
        from_driver_id: user.id,
        to_driver_id: data.to_driver_id,
        location: data.location,
      },
      conn
    );
    const updated = await packageRepo.updateAssignedDriver(data.package_id, data.to_driver_id, conn);
    return { handoff, package: updated, fromDriver: user, toDriver: { id: toDriver.id } };
  });

  const toUser = await userRepo.findById(data.to_driver_id);
  eventBus.emit('handoff.recorded', {
    package: result.package,
    fromDriver: result.fromDriver,
    toDriver: toUser,
    location: data.location,
  });

  return result.handoff;
}

export async function getHandoffsByPackage(packageId, user) {
  const pkg = await packageRepo.findById(packageId);
  if (!pkg) throw new AppError('Package not found', 404);
  const filters = applyBranchScope({ branch_id: pkg.branch_id }, user);
  if (user.role === 'driver') {
    if (pkg.assigned_driver !== user.id && pkg.registered_by !== user.id) {
      throw new AppError('Package not found', 404);
    }
  } else if (user.role === 'supervisor' && filters.branch_id !== pkg.branch_id) {
    throw new AppError('Package not found', 404);
  }
  return handoffRepo.findByPackageId(packageId);
}
