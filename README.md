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
- 384-dimensional embeddings via Supabase AI (`gte-small` model)
- Supabase Edge Function (`/functions/v1/embed`) for real-time query embedding
- `match_products` SQL function for vector similarity search (cosine, threshold 0.4)

**Analytics**
- Amplitude Analytics + Session Replay
- Custom event schema: search, Gift Helper, product views, cart, checkout

**Infrastructure**
- Vercel (frontend + serverless API route for Anthropic)

---

## Semantic Search

1. User types a query → 400 ms debounce
2. Frontend calls Supabase Edge Function with the raw text
3. Edge Function embeds the text with `gte-small` (384 dims)
4. `match_products` RPC compares against stored product embeddings
5. Top 8 results returned by cosine similarity

Gift Helper uses the same pipeline — a mood maps to a Polish-language query string which is embedded and matched against the catalogue.

The Gift Helper also has a text field for a conversation: `api/chat.ts` (Claude Haiku) replies and turns the conversation into a search query and an optional price limit, which go through the same pipeline. In local development Vite serves this endpoint itself and reads `ANTHROPIC_API_KEY` from `.env.local`.

---

## Key Files

```
src/
  hooks/useSemanticSearch.ts           # Search query → Edge Function → results
  lib/amplitude.ts                     # Event tracking + Session Replay init
  lib/anthropic.ts                     # Gift Helper recommendations (embed + match_products)
  components/GiftHelper.tsx            # Mood selection UI + recommendation cards
  pages/Category.tsx                   # Server-side paginated product grid
api/
  chat.ts                              # Vercel serverless — Gift Helper conversation (rate-limited)
  recommendations.ts                   # Vercel serverless — Anthropic fallback (rate-limited)
supabase/
  functions/embed/index.ts             # Edge Function — text → embedding
scripts/
  seed-products.ts                     # Dataset → Claude Batch API → Supabase
  generate-embeddings.ts               # Products → pgvector embeddings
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
