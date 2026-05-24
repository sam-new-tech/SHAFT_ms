import { query, queryConn } from '../config/db.js';

const PACKAGE_SELECT = `
  SELECT p.*,
         rb.full_name AS registered_by_name,
         ad.full_name AS assigned_driver_name,
         b.name AS branch_name
  FROM packages p
  JOIN branches b ON b.id = p.branch_id
  JOIN users rb ON rb.id = p.registered_by
  LEFT JOIN users ad ON ad.id = p.assigned_driver
`;

export async function findById(id, conn = null) {
  const exec = conn ? (sql, p) => queryConn(conn, sql, p) : query;
  const rows = await exec(`${PACKAGE_SELECT} WHERE p.id = ?`, [id]);
  return rows[0] || null;
}

export async function findByCode(code) {
  const rows = await query(`${PACKAGE_SELECT} WHERE p.code = ?`, [code]);
  return rows[0] || null;
}

export async function findAll(filters = {}) {
  let sql = `${PACKAGE_SELECT} WHERE 1=1`;
  const params = [];

  if (filters.branch_id) {
    sql += ' AND p.branch_id = ?';
    params.push(filters.branch_id);
  }
  if (filters.status) {
    sql += ' AND p.status = ?';
    params.push(filters.status);
  }
  if (filters.assigned_driver) {
    sql += ' AND p.assigned_driver = ?';
    params.push(filters.assigned_driver);
  }
  if (filters.driver_scope) {
    sql += ' AND (p.assigned_driver = ? OR p.registered_by = ?)';
    params.push(filters.driver_scope, filters.driver_scope);
  }

  sql += ' ORDER BY p.updated_at DESC';
  return query(sql, params);
}

export async function create(data, conn = null) {
  const exec = conn ? (sql, p) => queryConn(conn, sql, p) : query;
  const result = await exec(
    `INSERT INTO packages (
      code, branch_id, registered_by, assigned_driver,
      sender_name, sender_location, sender_contact,
      recipient_name, delivery_address, payment_status, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'registered')`,
    [
      data.code,
      data.branch_id,
      data.registered_by,
      data.assigned_driver,
      data.sender_name,
      data.sender_location,
      data.sender_contact || null,
      data.recipient_name,
      data.delivery_address,
      data.payment_status,
    ]
  );
  return findById(result.insertId, conn);
}

export async function updateStatus(id, status, timestamps = {}, conn = null) {
  const exec = conn ? (sql, p) => queryConn(conn, sql, p) : query;
  const fields = ['status = ?'];
  const params = [status];
  if (timestamps.pickup_time) {
    fields.push('pickup_time = ?');
    params.push(timestamps.pickup_time);
  }
  if (timestamps.delivery_time) {
    fields.push('delivery_time = ?');
    params.push(timestamps.delivery_time);
  }
  params.push(id);
  await exec(`UPDATE packages SET ${fields.join(', ')} WHERE id = ?`, params);
  return findById(id, conn);
}

export async function updateAssignedDriver(id, driverId, conn = null) {
  const exec = conn ? (sql, p) => queryConn(conn, sql, p) : query;
  await exec(`UPDATE packages SET assigned_driver = ? WHERE id = ?`, [driverId, id]);
  return findById(id, conn);
}

export async function lockById(id, conn) {
  const rows = await queryConn(
    conn,
    `SELECT * FROM packages WHERE id = ? FOR UPDATE`,
    [id]
  );
  return rows[0] || null;
}

export async function countTodayByBranch(branchId) {
  const rows = await query(
    `SELECT
       SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) AS registered,
       SUM(CASE WHEN status = 'delivered' AND DATE(updated_at) = CURDATE() THEN 1 ELSE 0 END) AS delivered,
       SUM(CASE WHEN status = 'issue' AND DATE(updated_at) = CURDATE() THEN 1 ELSE 0 END) AS issues
     FROM packages WHERE branch_id = ?`,
    [branchId]
  );
  return rows[0];
}

export async function nextCodeForToday() {
  const prefix = `PKG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-`;
  const rows = await query(
    `SELECT code FROM packages WHERE code LIKE ? ORDER BY id DESC LIMIT 1`,
    [`${prefix}%`]
  );
  if (!rows.length) return `${prefix}001`;
  const last = rows[0].code;
  const num = parseInt(last.split('-').pop(), 10) + 1;
  return `${prefix}${String(num).padStart(3, '0')}`;
}

export async function findStaleInTransit(hours = 24) {
  return query(
    `SELECT p.* FROM packages p
     WHERE p.status = 'in_transit'
       AND p.updated_at < DATE_SUB(NOW(), INTERVAL ? HOUR)
       AND NOT EXISTS (
         SELECT 1 FROM package_flags f
         WHERE f.package_id = p.id AND f.is_resolved = 0
           AND f.reason LIKE 'No update in over%'
       )`,
    [hours]
  );
}

export async function findStaleRegistered(hours = 4) {
  return query(
    `SELECT p.* FROM packages p
     WHERE p.status = 'registered'
       AND p.created_at < DATE_SUB(NOW(), INTERVAL ? HOUR)
       AND NOT EXISTS (
         SELECT 1 FROM package_flags f
         WHERE f.package_id = p.id AND f.is_resolved = 0
           AND f.reason LIKE 'Registered but not picked up%'
       )`,
    [hours]
  );
}

export async function findStaleIssues(hours = 2) {
  return query(
    `SELECT p.* FROM packages p
     WHERE p.status = 'issue'
       AND p.updated_at < DATE_SUB(NOW(), INTERVAL ? HOUR)
       AND NOT EXISTS (
         SELECT 1 FROM package_flags f
         WHERE f.package_id = p.id AND f.is_resolved = 0
           AND f.reason LIKE 'Unresolved issue%'
       )`,
    [hours]
  );
}
