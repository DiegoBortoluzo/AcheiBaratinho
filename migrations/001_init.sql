CREATE TABLE IF NOT EXISTS deals (
  id SERIAL PRIMARY KEY,
  fingerprint TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  brand TEXT,
  price NUMERIC NOT NULL,
  price_prev NUMERIC,
  discount_pct NUMERIC,
  currency TEXT NOT NULL,
  url TEXT NOT NULL,
  deeplink TEXT,
  image_url TEXT,
  seller TEXT,
  free_shipping BOOLEAN,
  score NUMERIC,
  posted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_deals_created_at ON deals (created_at);
CREATE INDEX IF NOT EXISTS idx_deals_score ON deals (score DESC);

CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  deal_id INTEGER NOT NULL REFERENCES deals(id),
  channel TEXT NOT NULL,
  message_id TEXT,
  ts TIMESTAMP NOT NULL DEFAULT now()
);