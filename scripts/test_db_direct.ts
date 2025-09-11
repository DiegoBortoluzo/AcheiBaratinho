import 'dotenv/config';
import { Pool } from 'pg';

async function run() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, minVersion: 'TLSv1.2' }
  });
  try {
    const { rows } = await pool.query('select version(), current_database(), current_user');
    console.log('OK:', rows[0]);
  } catch (e) {
    console.error('DIRECT DB ERROR:', e);
  } finally {
    await pool.end();
  }
}
run();
