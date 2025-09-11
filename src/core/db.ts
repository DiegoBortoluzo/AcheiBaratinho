import { Pool } from 'pg';
import fs from 'node:fs';
import { env } from './env.js';
import { logger } from './logger.js';
import type { NormalizedDeal } from '../types/core.js';

type SSLMode = 'no-verify' | 'verify' | 'verify-with-ca';
const mode = (process.env.DB_SSL_MODE as SSLMode) || 'no-verify';

let ssl: any;
if (mode === 'no-verify') {
  ssl = { rejectUnauthorized: false, minVersion: 'TLSv1.2' };
} else if (mode === 'verify-with-ca') {
  const caPath = process.env.DB_SSL_CA_PATH;
  if (caPath && fs.existsSync(caPath)) {
    const ca = fs.readFileSync(caPath, 'utf-8');
    ssl = { ca, minVersion: 'TLSv1.2' };
  } else {
    logger.warn('DB_SSL_MODE=verify-with-ca sem CA; caindo para no-verify.');
    ssl = { rejectUnauthorized: false, minVersion: 'TLSv1.2' };
  }
} else {
  // verify: usa CA do sistema
  ssl = { minVersion: 'TLSv1.2' };
}

logger.info({ sslMode: mode, hasCA: !!(ssl?.ca) }, 'DB SSL config');

export const pool = new Pool({
  connectionString: env.DATABASE_URL,  // sem ?ssl na URL
  ssl
});

export type DbDealRow = {
  id: number;
  fingerprint: string;
  source: string;
  title: string;
  brand: string | null;
  price: number | string;
  price_prev: number | string | null;
  discount_pct: number | string | null;
  currency: string;
  url: string;
  deeplink: string | null;
  image_url: string | null;
  seller: string | null;
  free_shipping: boolean | null;
  score: number | string | null;
  posted_at: string | null;
  created_at: string;
  updated_at: string;
};

export async function upsertDeal(deal: NormalizedDeal & { score: number }) {
  const q = `
    INSERT INTO deals
      (fingerprint, source, title, brand, price, price_prev, discount_pct, currency, url, deeplink, image_url, seller, free_shipping, score)
    VALUES
      ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
    ON CONFLICT (fingerprint) DO UPDATE SET
      title = EXCLUDED.title,
      brand = EXCLUDED.brand,
      price = EXCLUDED.price,
      price_prev = EXCLUDED.price_prev,
      discount_pct = EXCLUDED.discount_pct,
      currency = EXCLUDED.currency,
      url = EXCLUDED.url,
      deeplink = EXCLUDED.deeplink,
      image_url = EXCLUDED.image_url,
      seller = EXCLUDED.seller,
      free_shipping = EXCLUDED.free_shipping,
      score = EXCLUDED.score,
      updated_at = now()
    RETURNING id;
  `;
  const vals = [
    deal.fingerprint, deal.source, deal.title, deal.brand ?? null,
    deal.price, deal.pricePrev ?? null, deal.discountPct ?? null, deal.currency,
    deal.url, deal.deeplink ?? null, deal.imageUrl ?? null, deal.seller ?? null,
    deal.freeShipping ?? null, deal.score
  ];
  const res = await pool.query(q, vals);
  return res.rows[0]?.id as number | undefined;
}

export async function pickTopUnposted(limit: number, hoursWindow = 24): Promise<DbDealRow[]> {
  const q = `
    SELECT * FROM deals
    WHERE posted_at IS NULL
      AND created_at >= (now() - INTERVAL '${hoursWindow} hours')
    ORDER BY score DESC
    LIMIT $1
  `;
  const { rows } = await pool.query(q, [limit]);
  return rows as DbDealRow[];
}

export async function markPosted(dealId: number) {
  await pool.query('UPDATE deals SET posted_at = now() WHERE id = $1', [dealId]);
}

export async function recordPriceHistory(fp: string, price: number, currency: string) {
  await pool.query(
    'insert into price_history (fingerprint, price, currency) values ($1,$2,$3)',
    [fp, price, currency]
  );
}
export async function isHistoricLow(fp: string, price: number, days = 90) {
  const { rows } = await pool.query(
    `select min(price)::numeric as minp
     from price_history
     where fingerprint = $1
       and observed_at >= (now() - interval '${days} days')`,
    [fp]
  );
  const minp = rows[0]?.minp;
  return !minp || Number(price) <= Number(minp);
}
