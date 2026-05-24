import { query } from '../config/db.js';

export async function findAll() {
  return query(
    `SELECT b.*,
            (SELECT COUNT(*) FROM users u WHERE u.branch_id = b.id AND u.is_active = 1) AS user_count,
            (SELECT COUNT(*) FROM packages p WHERE p.branch_id = b.id) AS package_count
     FROM branches b
     ORDER BY b.name`
  );
}

export async function findById(id) {
  const rows = await query(
    `SELECT b.*,
            (SELECT COUNT(*) FROM users u WHERE u.branch_id = b.id AND u.is_active = 1) AS user_count,
            (SELECT COUNT(*) FROM packages p WHERE p.branch_id = b.id) AS package_count
     FROM branches b WHERE b.id = ?`,
    [id]
  );
  return rows[0] || null;
}

export async function create(data) {
  const result = await query(
    `INSERT INTO branches (name, location) VALUES (?, ?)`,
    [data.name, data.location]
  );
  return findById(result.insertId);
}

export async function update(id, data) {
  const fields = [];
  const params = [];
  if (data.name !== undefined) {
    fields.push('name = ?');
    params.push(data.name);
  }
  if (data.location !== undefined) {
    fields.push('location = ?');
    params.push(data.location);
  }
  if (fields.length === 0) return findById(id);
  params.push(id);
  await query(`UPDATE branches SET ${fields.join(', ')} WHERE id = ?`, params);
  return findById(id);
}
