import type { NormalizedDeal } from '../types/core.js';

export interface SourceAdapter {
  name: NormalizedDeal['source'];
  fetchLatest(params: { 
    query?: string; 
    categoryId?: string; 
    limit?: number;
  }): Promise<NormalizedDeal[]>;
  toDeeplink?(rawUrl: string): Promise<string | undefined>;
}