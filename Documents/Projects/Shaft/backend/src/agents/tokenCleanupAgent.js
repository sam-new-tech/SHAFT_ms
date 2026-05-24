import cron from 'node-cron';
import * as tokenRepo from '../repositories/tokenRepository.js';

export function registerTokenCleanupAgent() {
  cron.schedule('0 2 * * *', () => {
    tokenRepo.purgeExpired().catch((err) => {
      console.error('[TokenCleanupAgent] cron error:', err.message);
    });
  });
}
