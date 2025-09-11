import { pool } from '../src/core/db.js';
import { logger } from '../src/core/logger.js';

async function run() {
  try {
    const { rows } = await pool.query('select version(), current_database(), current_user');
    logger.info({ version: rows[0].version, db: rows[0].current_database, user: rows[0].current_user }, 'db ok');
  } catch (e) {
    console.error('DB ERROR:', e);
  } finally {
    await pool.end();
  }
}

run();
