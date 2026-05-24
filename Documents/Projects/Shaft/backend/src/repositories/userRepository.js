import { query } from '../config/db.js';

const USER_SELECT = `
  SELECT u.id, u.branch_id, u.role_id, u.full_name, u.email, u.is_active,
         u.created_at, u.updated_at, r.name AS role, b.name AS branch_name
  FROM users u
  JOIN roles r ON r.id = u.role_id
  JOIN branches b ON b.id = u.branch_id
`;

export async function findByEmail(email) {
  const rows = await query(
    `SELECT u.id, u.branch_id, u.role_id, u.full_name, u.email, u.password_hash,
            u.is_active, u.created_at, u.updated_at, r.name AS role
     FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE u.email = ?`,
    [email.toLowerCase()]
  );
  return rows[0] || null;
}

export async function findByIdWithRole(id) {
  const rows = await query(
    `SELECT u.id, u.branch_id, u.role_id, u.full_name, u.email, u.is_active,
            u.created_at, u.updated_at, r.name AS role, b.name AS branch_name
     FROM users u
     JOIN roles r ON r.id = u.role_id
     JOIN branches b ON b.id = u.branch_id
     WHERE u.id = ?`,
    [id]
  );
  return rows[0] || null;
}

export async function findById(id) {
  return findByIdWithRole(id);
}

export async function findAll(filters = {}) {
  let sql = `${USER_SELECT} WHERE 1=1`;
  const params = [];
  if (filters.branch_id) {
    sql += ' AND u.branch_id = ?';
    params.push(filters.branch_id);
  }
  if (filters.role) {
    sql += ' AND r.name = ?';
    params.push(filters.role);
  }
  sql += ' ORDER BY u.full_name';
  return query(sql, params);
}

export async function findByRoleAndBranch(roleName, branchId) {
  return query(
    `SELECT u.id, u.full_name, u.email, u.branch_id, r.name AS role
     FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE r.name = ? AND u.branch_id = ? AND u.is_active = 1`,
    [roleName, branchId]
  );
}

export async function findActiveDriver(id, branchId) {
  const rows = await query(
    `SELECT u.id FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE u.id = ? AND u.branch_id = ? AND r.name = 'driver' AND u.is_active = 1`,
    [id, branchId]
  );
  return rows[0] || null;
}

export async function create(data) {
  const result = await query(
    `INSERT INTO users (branch_id, role_id, full_name, email, password_hash)
     VALUES (?, (SELECT id FROM roles WHERE name = ?), ?, ?, ?)`,
    [data.branch_id, data.role, data.full_name, data.email.toLowerCase(), data.password_hash]
  );
  return findByIdWithRole(result.insertId);
}

export async function update(id, data) {
  const fields = [];
  const params = [];
  if (data.full_name !== undefined) {
    fields.push('full_name = ?');
    params.push(data.full_name);
  }
  if (data.email !== undefined) {
    fields.push('email = ?');
    params.push(data.email.toLowerCase());
  }
  if (data.branch_id !== undefined) {
    fields.push('branch_id = ?');
    params.push(data.branch_id);
  }
  if (data.role !== undefined) {
    fields.push('role_id = (SELECT id FROM roles WHERE name = ?)');
    params.push(data.role);
  }
  if (data.password_hash !== undefined) {
    fields.push('password_hash = ?');
    params.push(data.password_hash);
  }
  if (data.is_active !== undefined) {
    fields.push('is_active = ?');
    params.push(data.is_active ? 1 : 0);
  }
  if (fields.length === 0) return findByIdWithRole(id);
  params.push(id);
  await query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);
  return findByIdWithRole(id);
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, role_id, ...safe } = user;
  return safe;
}
