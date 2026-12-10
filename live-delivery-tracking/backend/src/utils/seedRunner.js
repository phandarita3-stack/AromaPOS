import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.resolve(__dirname, '../../../database');

async function runInit() {
  try {
    const schemaSql = await fs.readFile(path.join(dbDir, 'schema.sql'), 'utf8');
    const seedSql = await fs.readFile(path.join(dbDir, 'seed.sql'), 'utf8');

    console.log('[DB Init] Applying database/schema.sql...');
    await pool.query(schemaSql);

    console.log('[DB Init] Applying database/seed.sql...');
    await pool.query(seedSql);

    console.log('[DB Init] Database initialized and seeded successfully.');
  } catch (err) {
    console.error('[DB Init] Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runInit();
