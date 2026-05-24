import { query } from '../config/db.js';

export async function getLiveDailyStats(filters = {}) {
  let sql = `
    SELECT
      DATE(p.created_at) as date,
      b.id as branch_id,
      b.name as branch_name,
      SUM(CASE WHEN DATE(p.created_at) = DATE(p.created_at) THEN 1 ELSE 0 END) as registered,
      SUM(CASE WHEN p.status = 'delivered' THEN 1 ELSE 0 END) as delivered,
      SUM(CASE WHEN p.status = 'issue' THEN 1 ELSE 0 END) as issues
    FROM packages p
    JOIN branches b ON b.id = p.branch_id
    WHERE 1=1
  `;
  const params = [];

  if (filters.from_date) {
    sql += ' AND p.created_at >= ?';
    params.push(`${filters.from_date} 00:00:00`);
  }
  if (filters.to_date) {
    sql += ' AND p.created_at <= ?';
    params.push(`${filters.to_date} 23:59:59`);
  }
  if (filters.branch_id) {
    sql += ' AND b.id = ?';
    params.push(filters.branch_id);
  }

  sql += ' GROUP BY DATE(p.created_at), b.id, b.name ORDER BY DATE(p.created_at) DESC, b.name';
  return query(sql, params);
}

export async function getLiveWeeklyStats(fromDate, toDate, branchId = null) {
  let sql = `
    SELECT
      b.id as branch_id,
      b.name as branch_name,
      COUNT(p.id) as registered,
      SUM(CASE WHEN p.status = 'delivered' THEN 1 ELSE 0 END) as delivered,
      SUM(CASE WHEN p.status = 'issue' THEN 1 ELSE 0 END) as issues
    FROM branches b
    LEFT JOIN packages p ON b.id = p.branch_id AND p.created_at BETWEEN ? AND ?
    WHERE 1=1
  `;
  const params = [`${fromDate} 00:00:00`, `${toDate} 23:59:59`];

  if (branchId) {
    sql += ' AND b.id = ?';
    params.push(branchId);
  }

  sql += ' GROUP BY b.id, b.name ORDER BY b.name';
  return query(sql, params);
}

export async function upsertDaily(branchId, date, counts) {
  await query(
    `INSERT INTO daily_reports (branch_id, date, registered, delivered, issues)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       registered = VALUES(registered),
       delivered = VALUES(delivered),
       issues = VALUES(issues)`,
    [branchId, date, counts.registered, counts.delivered, counts.issues]
  );
}

export async function findDaily(filters = {}) {
  let sql = `
    SELECT dr.*, b.name AS branch_name
    FROM daily_reports dr
    JOIN branches b ON b.id = dr.branch_id
    WHERE 1=1`;
  const params = [];
  if (filters.branch_id) {
    sql += ' AND dr.branch_id = ?';
    params.push(filters.branch_id);
  }
  if (filters.date) {
    sql += ' AND dr.date = ?';
    params.push(filters.date);
  }
  if (filters.from_date) {
    sql += ' AND dr.date >= ?';
    params.push(filters.from_date);
  }
  if (filters.to_date) {
    sql += ' AND dr.date <= ?';
    params.push(filters.to_date);
  }
  sql += ' ORDER BY dr.date DESC, b.name';
  return query(sql, params);
}

export async function findWeekly(fromDate, toDate, branchId = null) {
  let sql = `
    SELECT dr.branch_id, b.name AS branch_name,
           SUM(dr.registered) AS registered,
           SUM(dr.delivered) AS delivered,
           SUM(dr.issues) AS issues
    FROM daily_reports dr
    JOIN branches b ON b.id = dr.branch_id
    WHERE dr.date >= ? AND dr.date <= ?`;
  const params = [fromDate, toDate];
  if (branchId) {
    sql += ' AND dr.branch_id = ?';
    params.push(branchId);
  }
  sql += ' GROUP BY dr.branch_id, b.name ORDER BY b.name';
  return query(sql, params);
}
