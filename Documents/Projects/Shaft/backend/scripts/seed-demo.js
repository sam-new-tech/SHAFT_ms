import dotenv from 'dotenv';
import { pool } from '../src/config/db.js';
import { hashPassword } from '../src/utils/password.js';

dotenv.config();

const DEMO_PASSWORD = 'Admin1234';

async function seed() {
  const password_hash = await hashPassword(DEMO_PASSWORD);

  await pool.execute(
    `INSERT IGNORE INTO users (id, branch_id, role_id, full_name, email, password_hash)
     VALUES (1, 1, 3, 'Demo Manager', 'manager@demo.com', ?)`,
    [password_hash]
  );

  await pool.execute(
    `INSERT IGNORE INTO users (id, branch_id, role_id, full_name, email, password_hash)
     VALUES (2, 1, 2, 'Demo Supervisor', 'supervisor@demo.com', ?)`,
    [password_hash]
  );

  await pool.execute(
    `INSERT IGNORE INTO users (id, branch_id, role_id, full_name, email, password_hash)
     VALUES (3, 1, 1, 'Demo Driver', 'driver@demo.com', ?)`,
    [password_hash]
  );

  console.log('Demo users (password: Admin1234):');
  console.log('  manager@demo.com');
  console.log('  supervisor@demo.com');
  console.log('  driver@demo.com');
  await pool.end();
}

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
