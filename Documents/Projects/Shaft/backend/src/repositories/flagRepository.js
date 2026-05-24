import { query } from '../config/db.js';

export async function create(data) {
  const result = await query(
    `INSERT INTO package_flags (package_id, reason) VALUES (?, ?)`,
    [data.package_id, data.reason]
  );
  const rows = await query(
    `SELECT f.*, p.code AS package_code
     FROM package_flags f
     JOIN packages p ON p.id = f.package_id
     WHERE f.id = ?`,
    [result.insertId]
  );
  return rows[0];
}

export async function findUnresolved(filters = {}) {
  let sql = `
    SELECT f.*, p.code AS package_code, p.branch_id, p.status AS package_status,
           ad.full_name AS assigned_driver_name
    FROM package_flags f
    JOIN packages p ON p.id = f.package_id
    LEFT JOIN users ad ON ad.id = p.assigned_driver
    WHERE f.is_resolved = 0`;
  const params = [];
  if (filters.branch_id) {
    sql += ' AND p.branch_id = ?';
    params.push(filters.branch_id);
  }
  sql += ' ORDER BY f.created_at DESC';
  return query(sql, params);
}

export async function findById(id) {
  const rows = await query(`SELECT * FROM package_flags WHERE id = ?`, [id]);
  return rows[0] || null;
}

export async function resolve(id, resolvedBy) {
  await query(
    `UPDATE package_flags SET is_resolved = 1, resolved_by = ?, resolved_at = NOW() WHERE id = ?`,
    [resolvedBy, id]
  );
  return findById(id);
}

export async function hasOpenFlag(packageId, reasonPrefix) {
  const rows = await query(
    `SELECT id FROM package_flags
     WHERE package_id = ? AND is_resolved = 0 AND reason LIKE ?`,
    [packageId, `${reasonPrefix}%`]
  );
  return rows.length > 0;
}
