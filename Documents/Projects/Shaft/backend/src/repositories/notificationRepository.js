import { query } from '../config/db.js';

export async function create(data) {
  const result = await query(
    `INSERT INTO notifications (user_id, package_id, type, message) VALUES (?, ?, ?, ?)`,
    [data.user_id, data.package_id || null, data.type, data.message]
  );
  const rows = await query(`SELECT * FROM notifications WHERE id = ?`, [result.insertId]);
  return rows[0];
}

export async function findByUserId(userId, unreadOnly = false) {
  let sql = `SELECT * FROM notifications WHERE user_id = ?`;
  const params = [userId];
  if (unreadOnly) sql += ' AND is_read = 0';
  sql += ' ORDER BY created_at DESC';
  return query(sql, params);
}

export async function markRead(id, userId) {
  const result = await query(
    `UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?`,
    [id, userId]
  );
  return result.affectedRows > 0;
}

export async function markAllRead(userId) {
  await query(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`, [userId]);
}
