# Achei Baratinho — Starter (MLB first, Amazon/eBay/AliExpress-ready)

Robô de ofertas focado em **validação rápida** usando **Mercado Livre** (API pública),
com estrutura preparada para plugar **Amazon PA‑API**, **eBay Browse** e **AliExpress Affiliate**.

## Pré‑requisitos
- Node 18+ e npm
- PostgreSQL 13+ (local)
- Um bot do Telegram (via **@BotFather**) e o **chat id** do seu canal/grupo

## Setup
```bash
# 1) Baixe as dependências
npm i

# 2) Configure o ambiente
cp .env.example .env
# edite o .env com DATABASE_URL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID

# 3) Crie o banco / tabelas
npm run db:init
```

## Rodando na prática
```bash
# Ingestão MLB (usa DEFAULT_QUERIES do .env)
npm run ingest:mlb

# Postar Top deals no Telegram (5 melhores não postados)
npm run post:telegram

# Ou rode o scheduler (ingere a cada 30 min; posta a cada 3 horas)
npm run dev
```

## Estrutura
- `src/types/core.ts` — tipos e contrato de adaptadores
- `src/sources/mlb.ts` — adaptador Mercado Livre (público)
- `src/sources/{amazon,ebay,aliexpress}.ts` — stubs prontos
- `src/core/*` — logger, env, db, scoring, utils
- `src/jobs/*` — ingestão MLB e postagem Telegram
- `migrations/001_init.sql` — tabelas mínimas

> **Importante:** para Amazon/eBay/AliExpress você precisará das credenciais de afiliado quando decidir plugar.
> Por ora, o pipeline funciona 100% com MLB.

## Observações
- O `discount_pct` do MLB usa `original_price` quando disponível; nem todo anúncio tem esse campo.
- Ajuste `DEFAULT_QUERIES` no `.env` para o seu nicho.
- Para WhatsApp, recomendo postar **digest** manual/semiautomático a partir do Telegram para evitar conflitos com ToS.