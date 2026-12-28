# Italica — Luxury Lingerie E-Commerce

A full-stack e-commerce app with two ways to discover products: semantic search and a conversational, AI-powered Gift Helper.

**Live:** deployed on Vercel · analytics in Amplitude · data in Supabase

---

## Product Discovery

| Path | How it works | Key event tracked |
|------|--------------|-------------------|
| **Search** | Search icon → semantic query → results | `Search Query Entered` |
| **Gift Helper** | Gift icon → mood button or free text → recommendations | `Gift Helper Mood Selected`, `Gift Helper Chat Message Sent` |

---

## Tech Stack

**Frontend**
- React + TypeScript + Vite
- Tailwind CSS + shadcn/ui

**Backend / Data**
- Supabase (PostgreSQL + pgvector)
- ~1 000 products seeded from a real dataset, enriched with Claude Batch API
- 1536-dimensional embeddings via OpenAI (`text-embedding-3-small`)
- Supabase Edge Function (`/functions/v1/embed-openai`) for real-time query embedding
- `match_products_hybrid` SQL function: Polish/English keyword matching plus cosine similarity

**Analytics**
- Amplitude Analytics + Session Replay
- Custom event schema: search, Gift Helper, product views, cart, checkout

**Infrastructure**
- Vercel (frontend + serverless API route for Anthropic)

---

## Semantic Search

1. User types a query → 400 ms debounce
2. Frontend calls Supabase Edge Function with the raw text
3. Edge Function embeds the text with OpenAI `text-embedding-3-small`
4. `match_products_hybrid` RPC ranks products by named features (type, material, cut; a small PL/EN glossary in the function) plus similarity to the stored embeddings
5. Top 8 results returned; if OpenAI is unavailable, keyword matching alone is used

Search quality is measured with `npx tsx scripts/eval-search.ts` (queries and relevance rules in `scripts/search-cases.ts`).

Gift Helper uses the same pipeline — a mood maps to a Polish-language query string which is embedded and matched against the catalogue.

The Gift Helper also has a text field for a conversation: `api/chat.ts` (Claude Haiku) replies and turns the conversation into a search query and an optional price limit, which go through the same pipeline. In local development Vite serves this endpoint itself and reads `ANTHROPIC_API_KEY` from `.env.local`.

---

## Key Files

```
src/
  hooks/useSemanticSearch.ts           # Header search query → results
  lib/search.ts                        # Edge Function + match_products_hybrid
  lib/amplitude.ts                     # Event tracking + Session Replay init
  lib/anthropic.ts                     # Gift Helper recommendations
  components/GiftHelper.tsx            # Mood selection UI + recommendation cards
  pages/Category.tsx                   # Server-side paginated product grid
api/
  chat.ts                              # Vercel serverless — Gift Helper conversation (rate-limited)
  recommendations.ts                   # Vercel serverless — Anthropic fallback (rate-limited)
supabase/
  functions/embed-openai/index.ts      # Edge Function — text → embedding, catalogue backfill
  migrations/                          # Search table and SQL function
scripts/
  seed-products.ts                     # Dataset → Claude Batch API → Supabase
  generate-embeddings.ts               # Embeds products that have no vector yet
```

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and fill in your keys
cp .env.example .env.local

# 3. Start dev server
npm run dev
```

Required environment variables (see `.env.example`):

| Variable | Where to get it |
|----------|----------------|
| `VITE_SUPABASE_URL` | Supabase project settings |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase project settings (anon key) |
| `VITE_AMPLITUDE_API_KEY` | Amplitude → Settings → Projects |
| `ANTHROPIC_API_KEY` | Claude Console (server-side only; also set it in Vercel) |
