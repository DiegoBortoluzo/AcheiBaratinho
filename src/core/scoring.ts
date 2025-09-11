import type { NormalizedDeal } from '../types/core.js';

const W = {
  DISCOUNT: Number(process.env.SCORE_W_DISCOUNT ?? 2),      // %OFF * 2
  FREE_SHIP: Number(process.env.SCORE_W_FREE_SHIP ?? 5),    // +5 se frete grátis
  BRAND: Number(process.env.SCORE_W_BRAND ?? 3),            // +3 se tem marca
  PRICE_LT_200: Number(process.env.SCORE_W_PRICE_LT_200 ?? 2),
  PRICE_LT_500: Number(process.env.SCORE_W_PRICE_LT_500 ?? 1),
  HIST_LOW: Number(process.env.SCORE_W_HIST_LOW ?? 20)      // +20 se mínimo histórico
};

export async function computeScore(
  d: NormalizedDeal,
  helpers?: { isHistoricLow?: (fp: string, price: number) => Promise<boolean> }
) {
  let s = 0;
  if (d.discountPct) s += d.discountPct * W.DISCOUNT;
  if (d.freeShipping) s += W.FREE_SHIP;
  if (d.brand) s += W.BRAND;
  if (d.price < 200) s += W.PRICE_LT_200;
  else if (d.price < 500) s += W.PRICE_LT_500;

  if (helpers?.isHistoricLow) {
    try {
      if (await helpers.isHistoricLow(d.fingerprint, d.price)) s += W.HIST_LOW;
    } catch {}
  }
  return Math.round(s);
}
