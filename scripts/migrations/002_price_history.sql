create table if not exists price_history (
  id bigserial primary key,
  fingerprint text not null,
  price numeric not null,
  currency text not null default 'BRL',
  observed_at timestamp with time zone not null default now()
);

create index if not exists idx_price_history_fp_time
  on price_history (fingerprint, observed_at desc);
