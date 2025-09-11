// src/jobs/ingest_mlb.ts
import { logger } from '../core/logger.js';
import { upsertDeal } from '../core/db.js';
import { mlbCatalogAdapter as mlbAdapter } from '../sources/mlb_catalog.js';
import { computeScore } from '../core/scoring.js';

function getQueries(): string[] {
  const raw = process.env.DEFAULT_QUERIES || 'tenis,smartphone,notebook';
  return raw.split(',').map(s => s.trim()).filter(Boolean);
}

async function run() {
  const queries = getQueries();
  logger.info({ queries }, 'ingest:mlb start');

  for (const query of queries) {
    try {
      const list = await mlbAdapter.fetchLatest({ query, limit: 40 });
      let inserted = 0;

      for (const d of list) {
        const score = await computeScore(d); // <<< usa o scorer novo
        const id = await upsertDeal({ ...d, score });
        if (id) inserted++;
      }

      logger.info({ query, count: inserted }, 'ingest:mlb ok');
    } catch (err) {
      logger.error({ err, query }, 'ingest:mlb error');
    }
  }
}

run().catch((err) => {
  logger.error({ err }, 'ingest:mlb fatal');
  process.exit(1);
});
