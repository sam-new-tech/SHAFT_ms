import * as packageRepo from '../repositories/packageRepository.js';
import * as statusLogRepo from '../repositories/statusLogRepository.js';
import * as handoffRepo from '../repositories/handoffRepository.js';
import { withTransaction } from '../config/db.js';
import { applyBranchScope } from '../middleware/branchScope.js';
import { eventBus } from '../events/bus.js';
import { AppError } from '../utils/responses.js';

const STATUS_TRANSITIONS = {
  registered: ['in_transit', 'issue'],
  in_transit: ['delivered', 'issue'],
  delivered: [],
  issue: ['in_transit', 'delivered'],
};

const PAYMENT_STATUSES = ['paid', 'unpaid', 'cod'];

export function buildPackageFilters(user, query) {
  const filters = applyBranchScope(
    {
      status: query.status,
      branch_id: query.branch_id ? parseInt(query.branch_id, 10) : undefined,
      assigned_driver: query.driver_id ? parseInt(query.driver_id, 10) : undefined,
    },
    user
  );
  if (user.role === 'driver') {
    filters.driver_scope = user.id;
    delete filters.assigned_driver;
  }
  return filters;
}

export async function listPackages(user, query) {
  const filters = buildPackageFilters(user, query);
  return packageRepo.findAll(filters);
}

export async function getPackage(id, user) {
  const pkg = await packageRepo.findById(id);
  if (!pkg) throw new AppError('Package not found', 404);
  assertPackageAccess(pkg, user);
  return pkg;
}

export async function createPackage(data, user) {
  if (user.role !== 'driver' && user.role !== 'manager') {
    throw new AppError('Forbidden', 403);
  }
  if (!PAYMENT_STATUSES.includes(data.payment_status)) {
    throw new AppError('Invalid payment status', 400);
  }
  const branchId = user.role === 'manager' && data.branch_id ? data.branch_id : user.branch_id;
  let code = data.code?.trim();
  if (!code) code = await packageRepo.nextCodeForToday();
  const existing = await packageRepo.findByCode(code);
  if (existing) throw new AppError('Package code already exists', 409);

  const registeredBy = user.role === 'driver' ? user.id : data.registered_by || user.id;
  const pkg = await packageRepo.create({
    code,
    branch_id: branchId,
    registered_by: registeredBy,
    assigned_driver: registeredBy,
    sender_name: data.sender_name,
    sender_location: data.sender_location,
    sender_contact: data.sender_contact,
    recipient_name: data.recipient_name,
    delivery_address: data.delivery_address,
    payment_status: data.payment_status,
  });

  eventBus.emit('package.registered', { package: pkg, registeredBy: user });
  return pkg;
}

export async function updateStatus(id, newStatus, notes, user) {
  if (user.role !== 'driver') throw new AppError('Forbidden', 403);

  const pkg = await withTransaction(async (conn) => {
    const locked = await packageRepo.lockById(id, conn);
    if (!locked) throw new AppError('Package not found', 404);
    if (locked.assigned_driver !== user.id && locked.registered_by !== user.id) {
      throw new AppError('Forbidden', 403);
    }
    const allowed = STATUS_TRANSITIONS[locked.status] || [];
    if (!allowed.includes(newStatus)) {
      throw new AppError(`Cannot transition from ${locked.status} to ${newStatus}`, 400);
    }

    const timestamps = {};
    if (newStatus === 'in_transit' && !locked.pickup_time) {
      timestamps.pickup_time = new Date();
    }
    if (newStatus === 'delivered') {
      timestamps.delivery_time = new Date();
    }

    const updated = await packageRepo.updateStatus(id, newStatus, timestamps, conn);
    return { updated, oldStatus: locked.status };
  });

  eventBus.emit('status.updated', {
    package: pkg.updated,
    updatedBy: user,
    oldStatus: pkg.oldStatus,
    newStatus,
    notes,
  });

  return pkg.updated;
}

export async function getPackageLogs(id, user) {
  const pkg = await getPackage(id, user);
  if (user.role === 'driver') {
    if (pkg.assigned_driver !== user.id && pkg.registered_by !== user.id) {
      throw new AppError('Forbidden', 403);
    }
  } else if (!['manager', 'supervisor'].includes(user.role)) {
    throw new AppError('Forbidden', 403);
  }
  const logs = await statusLogRepo.findByPackageId(pkg.id);
  const handoffs = await handoffRepo.findByPackageId(pkg.id);
  return { logs, handoffs };
}

function assertPackageAccess(pkg, user) {
  if (user.role === 'manager') return;
  if (user.role === 'supervisor' && pkg.branch_id === user.branch_id) return;
  if (
    user.role === 'driver' &&
    (pkg.assigned_driver === user.id || pkg.registered_by === user.id)
  ) {
    return;
  }
  throw new AppError('Package not found', 404);
}
