import type { NormalizedDeal } from '../types/core.js';
import type { SourceAdapter } from './SourceAdapter.js';

// Stub: Amazon PA-API 5.0 — implementar quando credenciais estiverem disponíveis.
export const amazonAdapter: SourceAdapter = {
  name: 'AMAZON',
  async fetchLatest() {
    // Implementar: chamada à PA-API (SearchItems / GetItems), normalização e deeplink.
    return [];
  },
  async toDeeplink(rawUrl: string) {
    // Implementar: gerar deeplink se necessário (PA-API já retorna com tag).
    return rawUrl;
  }
};