import cron from 'node-cron';
import * as packageRepo from '../repositories/packageRepository.js';
import * as flagRepo from '../repositories/flagRepository.js';
import { eventBus } from '../events/bus.js';

async function flagPackage(pkg, reason) {
  const exists = await flagRepo.hasOpenFlag(pkg.id, reason.split('—')[0].trim());
  if (exists) return;
  const flag = await flagRepo.create({ package_id: pkg.id, reason });
  eventBus.emit('flag.created', { package: pkg, reason });
  return flag;
}

async function runAnomalyChecks() {
  const staleTransit = await packageRepo.findStaleInTransit(24);
  for (const pkg of staleTransit) {
    await flagPackage(pkg, 'No update in over 24 hours — possible delay');
  }

  const staleRegistered = await packageRepo.findStaleRegistered(4);
  for (const pkg of staleRegistered) {
    await flagPackage(pkg, 'Registered but not picked up within 4 hours');
  }

  const staleIssues = await packageRepo.findStaleIssues(2);
  for (const pkg of staleIssues) {
    await flagPackage(pkg, 'Unresolved issue for over 2 hours');
  }
}

export function registerAnomalyAgent() {
  cron.schedule('*/30 * * * *', () => {
    runAnomalyChecks().catch((err) => {
      console.error('[AnomalyAgent] cron error:', err.message);
    });
  });
}
