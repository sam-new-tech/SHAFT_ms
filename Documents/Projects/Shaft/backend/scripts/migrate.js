import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });

  for (const file of ['001_schema.sql', '002_seed.sql']) {
    const sql = fs.readFileSync(path.join(__dirname, '..', 'sql', file), 'utf8');
    console.log(`Running ${file}...`);
    await conn.query(sql);
    console.log(`  done`);
  }

  await conn.end();
  console.log('Migrations complete');
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
