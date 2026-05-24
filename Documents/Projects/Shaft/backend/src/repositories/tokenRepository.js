import { pool, query } from '../config/db.js';

export async function isBlocked(tokenHash, jti) {
  const rows = await query(
    `SELECT id FROM token_blocklist
     WHERE (token_hash = ? OR jti = ?) AND expires_at > NOW()
     LIMIT 1`,
    [tokenHash, jti]
  );
  return rows.length > 0;
}

export async function addToBlocklist(tokenHash, jti, expiresAt) {
  await query(
    `INSERT INTO token_blocklist (token_hash, jti, expires_at) VALUES (?, ?, ?)`,
    [tokenHash, jti, expiresAt]
  );
}

export async function purgeExpired() {
  const [result] = await pool.execute(
    `DELETE FROM token_blocklist WHERE expires_at < NOW()`
  );
  return result.affectedRows ?? 0;
}
