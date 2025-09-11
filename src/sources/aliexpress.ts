import type { NormalizedDeal } from '../types/core.js';
import type { SourceAdapter } from './SourceAdapter.js';

// Stub: AliExpress Affiliate — implementar quando credenciais estiverem disponíveis.
export const aliexpressAdapter: SourceAdapter = {
  name: 'ALIEXPRESS',
  async fetchLatest() {
    // Implementar: endpoints de affiliate (product query/hot products) e normalização.
    return [];
  },
  async toDeeplink(rawUrl: string) {
    // Implementar: gerar deeplink via endpoint de affiliate.
    return rawUrl;
  }
};