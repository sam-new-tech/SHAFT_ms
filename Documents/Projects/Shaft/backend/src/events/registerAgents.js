import { registerNotificationAgent } from '../agents/notificationAgent.js';
import { registerAuditLogAgent } from '../agents/auditLogAgent.js';
import { registerAnomalyAgent } from '../agents/anomalyAgent.js';
import { registerReportAgent } from '../agents/reportAgent.js';
import { registerTokenCleanupAgent } from '../agents/tokenCleanupAgent.js';

export function registerAgents() {
  registerNotificationAgent();
  registerAuditLogAgent();
  registerAnomalyAgent();
  registerReportAgent();
  registerTokenCleanupAgent();
  console.log('Background agents registered');
}
