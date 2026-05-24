import { query, queryConn } from '../config/db.js';

export async function create(data, conn = null) {
  const exec = conn ? (sql, p) => queryConn(conn, sql, p) : query;
  const result = await exec(
    `INSERT INTO package_handoffs (package_id, from_driver_id, to_driver_id, location)
     VALUES (?, ?, ?, ?)`,
    [data.package_id, data.from_driver_id, data.to_driver_id, data.location || null]
  );
  return findById(result.insertId, conn);
}

export async function findById(id, conn = null) {
  const exec = conn ? (sql, p) => queryConn(conn, sql, p) : query;
  const rows = await exec(
    `SELECT h.*,
            fd.full_name AS from_driver_name,
            td.full_name AS to_driver_name
     FROM package_handoffs h
     JOIN users fd ON fd.id = h.from_driver_id
     JOIN users td ON td.id = h.to_driver_id
     WHERE h.id = ?`,
    [id]
  );
  return rows[0] || null;
}

export async function findByPackageId(packageId) {
  return query(
    `SELECT h.*,
            fd.full_name AS from_driver_name,
            td.full_name AS to_driver_name
     FROM package_handoffs h
     JOIN users fd ON fd.id = h.from_driver_id
     JOIN users td ON td.id = h.to_driver_id
     WHERE h.package_id = ?
     ORDER BY h.handoff_time DESC`,
    [packageId]
  );
}
