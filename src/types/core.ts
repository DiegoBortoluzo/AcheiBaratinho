export type Currency = 'BRL' | 'USD' | 'EUR';

export type NormalizedDeal = {
  fingerprint: string;    // único por fonte + item (ex.: mlb:MLB123456)
  title: string;
  brand?: string;
  price: number;
  pricePrev?: number;
  discountPct?: number;
  currency: Currency;
  url: string;            // url original
  deeplink?: string;      // link de afiliado (se houver)
  imageUrl?: string;
  seller?: string;
  freeShipping?: boolean;
  source: 'MLB' | 'AMAZON' | 'EBAY' | 'ALIEXPRESS';
  category?: string;
  score?: number;         // calculado no core
  metadata?: Record<string, any>;
};