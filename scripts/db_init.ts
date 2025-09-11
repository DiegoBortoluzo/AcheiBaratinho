import { readFileSync } from 'node:fs';
import { pool } from '../src/core/db.js';
import { logger } from '../src/core/logger.js';

async function run() {
  const sql = readFileSync('migrations/001_init.sql', 'utf-8');
  logger.info('Running migration 001_init.sql');
  await pool.query(sql);
  logger.info('Done.');
  process.exit(0);
}

run().catch(e => { 
  console.error(e); 
  process.exit(1);
});