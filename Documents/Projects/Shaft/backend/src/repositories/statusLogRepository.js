import { query, queryConn } from '../config/db.js';

export async function create(data, conn = null) {
  const exec = conn ? (sql, p) => queryConn(conn, sql, p) : query;
  const result = await exec(
    `INSERT INTO package_status_logs (package_id, updated_by, old_status, new_status, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [data.package_id, data.updated_by, data.old_status, data.new_status, data.notes || null]
  );
  const rows = await exec(
    `SELECT l.*, u.full_name AS updated_by_name
     FROM package_status_logs l
     JOIN users u ON u.id = l.updated_by
     WHERE l.id = ?`,
    [result.insertId]
  );
  return rows[0];
}

export async function findByPackageId(packageId) {
  return query(
    `SELECT l.*, u.full_name AS updated_by_name
     FROM package_status_logs l
     JOIN users u ON u.id = l.updated_by
     WHERE l.package_id = ?
     ORDER BY l.created_at ASC`,
    [packageId]
  );
}
