import * as notificationRepo from '../repositories/notificationRepository.js';
import * as userRepo from '../repositories/userRepository.js';
import { eventBus } from '../events/bus.js';

async function getSupervisors(branchId) {
  return userRepo.findByRoleAndBranch('supervisor', branchId);
}

async function getManagers(branchId) {
  return userRepo.findByRoleAndBranch('manager', branchId);
}

async function notifyUsers(users, payload) {
  for (const user of users) {
    await notificationRepo.create({
      user_id: user.id,
      package_id: payload.package_id,
      type: payload.type,
      message: payload.message,
    });
  }
}

export function registerNotificationAgent() {
  eventBus.on('package.registered', async ({ package: pkg, registeredBy }) => {
    try {
      const supervisors = await getSupervisors(pkg.branch_id);
      await notifyUsers(supervisors, {
        package_id: pkg.id,
        type: 'package.registered',
        message: `Package ${pkg.code} registered by ${registeredBy.full_name}`,
      });
    } catch (err) {
      console.error('[NotificationAgent] package.registered:', err.message);
    }
  });

  eventBus.on('status.updated', async ({ package: pkg, updatedBy, newStatus }) => {
    try {
      const supervisors = await getSupervisors(pkg.branch_id);
      const message = `Package ${pkg.code} status changed to ${newStatus} by ${updatedBy.full_name}`;
      await notifyUsers(supervisors, {
        package_id: pkg.id,
        type: 'status.updated',
        message,
      });
      if (newStatus === 'delivered' || newStatus === 'issue') {
        const managers = await getManagers(pkg.branch_id);
        await notifyUsers(managers, {
          package_id: pkg.id,
          type: 'status.updated',
          message,
        });
      }
    } catch (err) {
      console.error('[NotificationAgent] status.updated:', err.message);
    }
  });

  eventBus.on('handoff.recorded', async ({ package: pkg, fromDriver, toDriver }) => {
    try {
      const supervisors = await getSupervisors(pkg.branch_id);
      await notifyUsers(supervisors, {
        package_id: pkg.id,
        type: 'handoff.recorded',
        message: `${pkg.code} handed off from ${fromDriver.full_name} to ${toDriver.full_name}`,
      });
    } catch (err) {
      console.error('[NotificationAgent] handoff.recorded:', err.message);
    }
  });
}
