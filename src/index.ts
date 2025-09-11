import cron from 'node-cron';
import { logger } from './core/logger.js';
import { spawn } from 'node:child_process';
import process from 'node:process';

function runScript(tsFile: string) {
  return new Promise<void>((resolve, reject) => {
    const p = spawn(process.execPath, ['node_modules/ts-node/dist/bin.js', tsFile], { stdio: 'inherit' });
    p.on('exit', code => code === 0 ? resolve() : reject(new Error(`script ${tsFile} exited ${code}`)));
  });
}

logger.info('scheduler starting...');

// Ingesta a cada 30 minutos
cron.schedule('*/30 * * * *', async () => {
  logger.info('CRON ingest_mlb');
  try { await runScript('src/jobs/ingest_mlb.ts'); } catch (e) { logger.error(String(e)); }
}, { scheduled: true });

// Posta a cada 3 horas, no minuto 15 (00:15, 03:15, 06:15, ...)
cron.schedule('15 */3 * * *', async () => {
  logger.info('CRON post_telegram');
  try { await runScript('src/jobs/post_telegram.ts'); } catch (e) { logger.error(String(e)); }
}, { scheduled: true });

logger.info('scheduler ready. Press Ctrl+C to stop.');