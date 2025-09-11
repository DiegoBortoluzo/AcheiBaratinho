// src/sources/mlb_catalog.ts
import axios from 'axios';
import type { NormalizedDeal, Currency } from '../types/core.js';
import type { SourceAdapter } from './SourceAdapter.js';
import { fingerprintFromUrl } from '../core/utils.js';

const BASE = 'https://api.mercadolibre.com';

function normalizeCurrency(val: any): Currency {
  const v = String(val || '').toUpperCase();
  switch (v) {
    case 'BRL':
    case 'USD':
    case 'ARS':
    case 'CLP':
    case 'COP':
    case 'MXN':
    case 'UYU':
    case 'VES':
    case 'PEN':
      return v as Currency;
    default:
      return 'BRL' as Currency;
  }
}

export const mlbCatalogAdapter: SourceAdapter = {
  // <- precisa bater com o union NormalizedDeal['source']
  name: 'MLB',
  async fetchLatest({ query, categoryId, limit = 30 }): Promise<NormalizedDeal[]> {
    const token = process.env.MELI_ACCESS_TOKEN;
    if (!token) throw new Error('Faltou MELI_ACCESS_TOKEN no .env');

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'User-Agent': 'AcheiBaratinhoBot/1.0 (+node)',
      'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      Referer: 'https://www.mercadolivre.com.br/'
    };

    const url = `${BASE}/products/search`;
    const params: Record<string, any> = { site_id: 'MLB', limit };
    if (query) params.q = query;
    if (categoryId) params.category = categoryId;

    const resp = await axios.get(url, { headers, params, validateStatus: () => true });

    if (resp.status === 401 || resp.status === 403) return [];
    if (resp.status >= 400) {
      const snippet = typeof resp.data === 'string'
        ? resp.data.slice(0, 200)
        : JSON.stringify(resp.data || {}).slice(0, 200);
      throw new Error(`ML catalog error ${resp.status}: ${snippet}`);
    }

    const data = resp.data || {};
    const items: any[] =
      Array.isArray(data.results) ? data.results :
      Array.isArray(data.products) ? data.products : [];

    return items.map((it: any): NormalizedDeal => {
      const title: string =
        it.title ?? it.name ?? it.short_title ?? it.plain_text ?? 'Produto';

      const winner = it.buy_box_winner || it.buybox_winner || it.buy_box || it.buybox || null;

      const price: number | undefined =
        winner?.price ??
        winner?.sale_price ??
        (typeof it.price === 'object' ? it.price?.amount : it.price);

      const currency: Currency = normalizeCurrency(
        winner?.currency_id ??
        it.currency_id ??
        (typeof it.price === 'object' ? it.price?.currency_id : undefined)
      );

      const pricePrev: number | undefined =
        winner?.original_price ??
        (typeof it.original_price === 'number' ? it.original_price : undefined);

      const discountPct =
        pricePrev && pricePrev > 0 && typeof price === 'number'
          ? Math.round(((pricePrev - price) / pricePrev) * 1000) / 10
          : undefined;

      let imageUrl: string | undefined =
        it.thumbnail?.url ?? it.thumbnail ??
        it.pictures?.[0]?.url ?? it.pictures?.[0]?.secure_url ??
        it.cover?.url;

      if (typeof imageUrl === 'string') {
        imageUrl = imageUrl.replace('-I.jpg', '-O.jpg');
      }

      const permalink: string | undefined =
        winner?.permalink ??
        it.permalink ??
        (it.id ? `https://www.mercadolivre.com.br/p/${it.id}` : undefined);

      const brand =
        it.brand ??
        it.attributes?.find((a: any) => a.id === 'BRAND' || a.name === 'Marca')?.value_name;

      const category = it.category_id ?? it.domain_id;

      const fingerprint = fingerprintFromUrl('mlb', permalink ?? `https://www.mercadolivre.com.br/p/${it.id ?? title}`);

      return {
        fingerprint,
        title,
        brand,
        price: typeof price === 'number' ? price : 0,
        pricePrev,
        discountPct,
        currency,
        url: permalink ?? 'https://www.mercadolivre.com.br/',
        imageUrl,
        seller: winner?.seller_id ? String(winner.seller_id) : undefined,
        freeShipping: winner?.shipping?.free_shipping ?? undefined,
        source: 'MLB', // mantém coerente com o union
        category,
        metadata: {
          catalog_id: it.id,
          buybox_item_id: winner?.item_id ?? winner?.id
        }
      };
    });
  },

  async toDeeplink(rawUrl: string) {
    return rawUrl;
  }
};
