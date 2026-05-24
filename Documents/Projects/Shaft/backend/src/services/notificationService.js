import * as notificationRepo from '../repositories/notificationRepository.js';
import { AppError } from '../utils/responses.js';

export async function listForUser(userId, query) {
  const unreadOnly = query.unread === 'true';
  return notificationRepo.findByUserId(userId, unreadOnly);
}

export async function markRead(id, userId) {
  const ok = await notificationRepo.markRead(id, userId);
  if (!ok) throw new AppError('Notification not found', 404);
  return { id, is_read: true };
}

export async function markAllRead(userId) {
  await notificationRepo.markAllRead(userId);
  return { message: 'All notifications marked as read' };
}
