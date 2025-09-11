import axios from 'axios';
import type { NormalizedDeal } from '../types/core.js';
import type { SourceAdapter } from './SourceAdapter.js';
import { fingerprintFromUrl } from '../core/utils.js';

const BASE = 'https://api.mercadolibre.com';

export const mlbAdapter: SourceAdapter = {
  name: 'MLB',
  async fetchLatest({ query, categoryId, limit = 40 }): Promise<NormalizedDeal[]> {
    const params: Record<string, any> = { limit };
    if (query) params.q = query;
    if (categoryId) params.category = categoryId;

    const token = process.env.MELI_ACCESS_TOKEN;
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'User-Agent': 'AcheiBaratinhoBot/1.0 (+node)',
      'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      Referer: 'https://www.mercadolivre.com.br/'
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const url = `${BASE}/sites/MLB/search`;

    // 1ª tentativa: Authorization header
    let resp = await axios.get(url, { params, headers, validateStatus: () => true });

    // Fallback: se 401/403, tenta com token no query param e SEM Authorization
    if ((resp.status === 401 || resp.status === 403) && token) {
      const params2 = { ...params, access_token: token };
      const headers2 = { ...headers };
      delete (headers2 as any).Authorization;
      resp = await axios.get(url, { params: params2, headers: headers2, validateStatus: () => true });
    }

    if (resp.status >= 400) {
      const snippet = typeof resp.data === 'string' ? resp.data.slice(0, 200) : JSON.stringify(resp.data || {}).slice(0, 200);
      throw new Error(`ML search error ${resp.status}: ${snippet}`);
    }

    const data = resp.data;
    const results = Array.isArray(data?.results) ? data.results : [];

    return results.map((r: any): NormalizedDeal => {
      const price: number = r.price;
      const pricePrev: number | undefined = r.original_price ?? undefined;
      const discountPct = (r.original_price && r.original_price > 0)
        ? Math.round(((r.original_price - r.price) / r.original_price) * 1000) / 10
        : undefined;

      let imageUrl: string | undefined = r.thumbnail;
      if (typeof imageUrl === 'string') imageUrl = imageUrl.replace('-I.jpg', '-O.jpg');

      const fp = fingerprintFromUrl('mlb', r.permalink);

      return {
        fingerprint: fp,
        title: r.title,
        brand: r.attributes?.find((a: any) => a.id === 'BRAND')?.value_name,
        price,
        pricePrev,
        discountPct,
        currency: (r.currency_id || 'BRL'),
        url: r.permalink,
        imageUrl,
        seller: r.seller?.id ? String(r.seller.id) : undefined,
        freeShipping: Boolean(r.shipping?.free_shipping),
        source: 'MLB',
        category: r.category_id,
        metadata: { mlb_id: r.id }
      };
    });
  },
  async toDeeplink(rawUrl: string) {
    return rawUrl;
  }
};
