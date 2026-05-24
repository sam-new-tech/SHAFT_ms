import * as statusLogRepo from '../repositories/statusLogRepository.js';
import { eventBus } from '../events/bus.js';

export function registerAuditLogAgent() {
  eventBus.on('status.updated', async ({ package: pkg, updatedBy, oldStatus, newStatus, notes }) => {
    try {
      await statusLogRepo.create({
        package_id: pkg.id,
        updated_by: updatedBy.id,
        old_status: oldStatus,
        new_status: newStatus,
        notes,
      });
    } catch (err) {
      console.error('[AuditLogAgent] status.updated:', err.message);
    }
  });
}
