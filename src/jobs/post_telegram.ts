// src/jobs/post_telegram.ts
import axios from 'axios';
import { logger } from '../core/logger.js';
import { type DbDealRow, pickTopUnposted, markPosted } from '../core/db.js';

// ===== Configs =====
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const POST_SCORE_THRESHOLD = Number(process.env.POST_SCORE_THRESHOLD ?? 25);
const POST_MAX_PER_RUN = Number(process.env.POST_MAX_PER_RUN ?? 5);
const HOURS_WINDOW = Number(process.env.POST_WINDOW_HOURS ?? 24);
const POST_DELAY_MS = Number(process.env.POST_DELAY_MS ?? 1200);

// ===== Helpers =====
function escapeHtml(s: string) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatPrice(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(amount);
  } catch {
    // fallback simples
    return `R$ ${amount.toFixed(2).replace('.', ',')}`;
  }
}

function buildCaption(d: DbDealRow) {
  const title = escapeHtml(d.title);
  const priceLine = `${formatPrice(Number(d.price), d.currency)}` +
    (d.discount_pct != null ? `  (-${Number(d.discount_pct)}%)` : '');
  const brand = d.brand ? `\nMarca: ${escapeHtml(String(d.brand))}` : '';
  const ship = d.free_shipping ? `\nFrete: grátis` : '';
  const score = d.score != null ? `\nScore: ${Number(d.score)}` : '';
  const url = d.url;

  // HTML parse_mode
  return `<b>${title}</b>\n${priceLine}${brand}${ship}${score}\n\n${escapeHtml(url)}`;
}

async function sendToTelegram(d: DbDealRow) {
  if (!BOT_TOKEN || !CHAT_ID) {
    throw new Error('Defina TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID no .env');
  }

  const caption = buildCaption(d);
  const base = `https://api.telegram.org/bot${BOT_TOKEN}`;

  // Tenta com foto (quando existir)
  if (d.image_url) {
    try {
      await axios.post(`${base}/sendPhoto`, {
        chat_id: CHAT_ID,
        photo: d.image_url,
        caption,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      }, { timeout: 15000 });
      return 'photo';
    } catch (e) {
      // fallback para texto
      logger.warn({ id: d.id, err: (e as any)?.message }, 'sendPhoto falhou; tentando sendMessage');
    }
  }

  // Texto
  await axios.post(`${base}/sendMessage`, {
    chat_id: CHAT_ID,
    text: caption,
    parse_mode: 'HTML',
    disable_web_page_preview: false
  }, { timeout: 15000 });

  return 'text';
}

async function run() {
  if (!BOT_TOKEN || !CHAT_ID) {
    logger.error('TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID ausentes no .env');
    process.exit(1);
  }

  const candidates: DbDealRow[] = await pickTopUnposted(POST_MAX_PER_RUN * 4, HOURS_WINDOW);
  logger.info({ found: candidates.length, thresh: POST_SCORE_THRESHOLD }, 'post:telegram candidates');

  // ordena por score desc (garantia)
  candidates.sort((a, b) => Number(b.score ?? 0) - Number(a.score ?? 0));

  let toPost = candidates
    .filter(c => Number(c.score ?? -9999) >= POST_SCORE_THRESHOLD)
    .slice(0, POST_MAX_PER_RUN);

  // fallback: se ninguém bateu o threshold, pega os top-K
  if (toPost.length === 0 && candidates.length > 0) {
    toPost = candidates.slice(0, POST_MAX_PER_RUN);
    logger.warn({ fallback: true, count: toPost.length }, 'sem itens >= threshold; usando top-K');
  }

  logger.info({
    posting: toPost.length,
    sample_scores: candidates.slice(0, 10).map(c => Number(c.score ?? 0))
  }, 'post:telegram');

  for (const d of toPost) {
    try {
      const mode = await sendToTelegram(d);
      await markPosted(Number(d.id));
      logger.info({ id: d.id, mode }, 'posted');
      // espaçamento para evitar flood
      if (POST_DELAY_MS > 0) await new Promise(r => setTimeout(r, POST_DELAY_MS));
    } catch (err) {
      logger.error({ id: d.id, err }, 'post failed');
    }
  }
}

run().catch(err => {
  logger.error({ err }, 'post:telegram fatal');
  process.exit(1);
});
