import cron from 'node-cron';
import * as branchRepo from '../repositories/branchRepository.js';
import * as packageRepo from '../repositories/packageRepository.js';
import * as reportRepo from '../repositories/reportRepository.js';

async function generateDailyReports() {
  const branches = await branchRepo.findAll();
  const today = new Date().toISOString().slice(0, 10);
  for (const branch of branches) {
    const counts = await packageRepo.countTodayByBranch(branch.id);
    await reportRepo.upsertDaily(branch.id, today, {
      registered: Number(counts.registered) || 0,
      delivered: Number(counts.delivered) || 0,
      issues: Number(counts.issues) || 0,
    });
  }
}

export function registerReportAgent() {
  cron.schedule('59 23 * * *', () => {
    generateDailyReports().catch((err) => {
      console.error('[ReportAgent] cron error:', err.message);
    });
  });
}
