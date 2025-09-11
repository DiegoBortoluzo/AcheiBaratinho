import type { NormalizedDeal } from '../types/core.js';
import type { SourceAdapter } from './SourceAdapter.js';

// Stub: eBay Browse API + EPN — implementar quando credenciais estiverem disponíveis.
export const ebayAdapter: SourceAdapter = {
  name: 'EBAY',
  async fetchLatest() {
    // Implementar: chamada à Browse API (search), normalização e uso do itemAffiliateWebUrl quando disponível.
    return [];
  },
  async toDeeplink(rawUrl: string) {
    return rawUrl;
  }
};