/**
 * Creates the first manager user. Run after applying SQL migrations.
 * Usage: node scripts/bootstrap-manager.js
 */
import dotenv from 'dotenv';
import readline from 'readline';
import { pool } from '../src/config/db.js';
import { hashPassword, validatePasswordStrength } from '../src/utils/password.js';

dotenv.config();

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((resolve) => rl.question(q, resolve));

async function main() {
  console.log('Bootstrap manager account\n');
  const full_name = await ask('Full name: ');
  const email = (await ask('Email: ')).toLowerCase().trim();
  const password = await ask('Password: ');
  const branchId = parseInt(await ask('Branch ID (default 1): ') || '1', 10);

  const pwdError = validatePasswordStrength(password);
  if (pwdError) {
    console.error(pwdError);
    process.exit(1);
  }

  const password_hash = await hashPassword(password);
  const [result] = await pool.execute(
    `INSERT INTO users (branch_id, role_id, full_name, email, password_hash)
     VALUES (?, (SELECT id FROM roles WHERE name = 'manager'), ?, ?, ?)`,
    [branchId, full_name, email, password_hash]
  );

  console.log(`\nManager created with id=${result.insertId}`);
  rl.close();
  await pool.end();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
