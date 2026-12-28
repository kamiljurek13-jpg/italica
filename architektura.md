# Architektura systemu — Italica

## Przegląd systemu

Italica to demostracyjny sklep e-commerce z bielizną luksusową (marka *Linea*). Produkty można znaleźć na dwa sposoby: przez wyszukiwanie semantyczne albo z Gift Helperem (nastrój lub rozmowa). Cały frontend działa jako Single Page Application (PWA) hostowane na Vercel. Dane produktowe przechowywane są w Supabase (PostgreSQL + pgvector), a analityka i sesje rejestrowane są w Amplitude.

---

## Diagram architektury

```mermaid
flowchart TD
    Browser["Przeglądarka (React SPA)"]
    Vercel["Vercel (hosting + CDN)\ndist/ — statyczny build PWA"]
    APIRoute["Vercel Serverless Function\n/api/recommendations\nfallback Gift Helper"]
    Anthropic["Anthropic API\nClaude Haiku 4.5\n(fallback rekomendacje)"]
    EdgeFn["Supabase Edge Function\n/functions/v1/embed-openai\nDeno runtime"]
    OpenAI["OpenAI API\ntext-embedding-3-small\n(1536-dim)"]
    Supabase["Supabase (PostgreSQL)\nproducts + product_embeddings\nmatch_products_hybrid"]
    Amplitude["Amplitude Analytics\n+ Session Replay"]

    Browser --> Vercel
    Browser -->|"POST {text}"| EdgeFn
    EdgeFn --> OpenAI
    OpenAI -->|"embedding 1536-dim"| EdgeFn
    EdgeFn -->|"embedding"| Browser
    Browser -->|"RPC match_products_hybrid"| Supabase
    Supabase -->|"top-N produktów"| Browser
    Browser -->|"fallback mood→rekomendacje"| APIRoute
    APIRoute --> Anthropic
    APIRoute --> Supabase
    Anthropic -->|"wybrane ID produktów"| APIRoute
    APIRoute -->|"rekomendacje"| Browser
    Browser -->|"eventy analityczne"| Amplitude
```

---

## Komponenty

| Komponent | Plik / ścieżka | Technologia | Odpowiedzialność |
|---|---|---|---|
| **SPA Frontend** | `src/` | React 18 + TypeScript + Vite, Tailwind, shadcn/ui | Renderowanie UI, routing, stan koszyka |
| **Router** | `src/App.tsx` | react-router-dom v6 | Mapowanie URL na strony (12 ścieżek) |
| **Semantic Search** | `src/hooks/useSemanticSearch.ts` | TanStack Query, fetch | Debounce 400 ms → Edge Function → `match_products_hybrid` RPC; min 3 znaki |
| **Gift Helper (primary)** | `src/lib/anthropic.ts` | fetch, Supabase RPC | Nastrój → polskie zapytanie tekstowe → embed → `match_products_hybrid`; top 3 |
| **Gift Helper UI** | `src/components/GiftHelper.tsx` | React | Wybór nastroju (sleepy/sexy/daily) → karty rekomendacji |
| **API Chat** | `api/chat.ts` | Vercel Serverless, `@vercel/node` | Rozmowa w Gift Helperze: Claude Haiku odpowiada i układa zapytanie oraz limit ceny; rate limit 30 req/IP/godz. |
| **API Recommendations** | `api/recommendations.ts` | Vercel Serverless, `@vercel/node` | Fallback: Anthropic Claude Haiku wybiera produkty z tabeli wg nastroju; rate limit 10 req/IP/godz. |
| **Edge Function embed-openai** | `supabase/functions/embed-openai/index.ts` | Deno, OpenAI API | Przyjmuje tekst → `text-embedding-3-small` → wektor 1536-dim; akcja `backfill` przelicza brakujące produkty |
| **Supabase Client** | `src/lib/supabase.ts` | `@supabase/supabase-js` | Singleton klienta; publishable key, tylko operacje dozwolone przez RLS |
| **Produkty hook** | `src/hooks/useProducts.ts` | TanStack Query | Lista produktów + paginacja (24/strona) wg kategorii |
| **Koszyk** | `src/context/CartContext.tsx` | React Context, localStorage | Stan koszyka; reset przy nowej sesji (sessionStorage sentinel) |
| **Amplitude** | `src/lib/amplitude.ts` | `@amplitude/analytics-browser`, Session Replay plugin | Inicjalizacja, nazwane eventy |
| **Skrypt seed** | `scripts/seed-products.ts` | tsx, Supabase SDK | Import produktów z datasetu Kaggle przez Claude Batch API → Supabase |
| **Skrypt embeddings** | `scripts/generate-embeddings.ts` | tsx, fetch | Woła akcję `backfill`, aż każdy produkt ma wektor |

---

## Źródła danych

### Supabase — PostgreSQL + pgvector

Tabela `products` (schemat ustalony empirycznie z kodu):

| Kolumna | Typ | Rola |
|---|---|---|
| `id` | uuid | klucz główny |
| `name` | text | nazwa produktu |
| `category` | text | `biustonosze \| majtki \| zestawy \| piżamy` |
| `price` | numeric | cena w PLN |
| `description` | text | opis (źródło do embeddingu) |
| `image_url` | text | URL obrazka (Supabase Storage `ItalicaImages` [do weryfikacji]) |
| `color` | text\|null | kolor |
| `mood` | text[] | `sleepy \| sexy \| daily` — tablica nastrojów |
| `sku` | text\|null | numer SKU |
| `rating` | numeric\|null | ocena (backfill skryptem) |
| `family` | text\|null | rodzina/kolekcja produktu |
| `details` | jsonb\|null | lista `{label, value}` — specyfikacja |
| `reviews` | jsonb\|null | lista `{author, rating, text}` |
| `embedding` | vector(384) | poprzedni wektor gte-small; do usunięcia po wdrożeniu nowej wyszukiwarki na produkcję |
| `created_at` | timestamptz | czas insertu |

**Tabela `product_embeddings`** — `product_id`, `embedding vector(1536)` (OpenAI).

**Funkcja SQL `match_products_hybrid`** — słownik PL/EN dla konkretnych cech (rodzaj, materiał, krój) plus cosine similarity; bez wektora zapytania szuka po samych słowach kluczowych.

**Rozmiar danych**: ~1 000 produktów (z datasetu Kaggle, wzbogaconych przez Claude Batch API).

### localStorage / sessionStorage (przeglądarka)

| Klucz | Magazyn | Zawartość |
|---|---|---|
| `italica-cart` | localStorage | Koszyk (serializowany JSON) |
| `italica-session` | sessionStorage | Sentinel nowej sesji; reset koszyka przy nowym oknie |

---

## Integracje i połączenia

| Integracja | Kierunek | Uwierzytelnianie | Uwagi |
|---|---|---|---|
| **Supabase REST API** | Frontend → Supabase | Publishable key (`VITE_SUPABASE_PUBLISHABLE_KEY`); RLS po stronie DB | Odczyt produktów, RPC `match_products_hybrid` |
| **Supabase Edge Function `/embed-openai`** | Frontend → Supabase → OpenAI | Bearer publishable key; `OPENAI_API_KEY` w sekretach Supabase | Przekształcanie tekstu w wektor 1536-dim |
| **Supabase** (skrypty) | Lokalny skrypt → Supabase | Secret key (`VITE_SUPABASE_SECRET_KEY`) — TYLKO lokalnie, nie w bundlu | Seed, embeddingi |
| **Anthropic API** | Vercel API Route → Anthropic | `ANTHROPIC_API_KEY` (env Vercel, nigdy w kliencie) | Fallback rekomendacje Gift Helper; model: `claude-haiku-4-5-20251001` |
| **Amplitude Analytics** | Frontend → Amplitude | `VITE_AMPLITUDE_API_KEY` (publiczny, w bundlu) | Eventy + Session Replay (100% próbkowanie, maska conservative) |

---

## Przepływ danych

### Wyszukiwanie semantyczne

```
Użytkownik wpisuje zapytanie (≥3 znaki)
  → 400 ms debounce (useSemanticSearch)
  → POST /functions/v1/embed-openai  {text: zapytanie}
    → OpenAI text-embedding-3-small → wektor 1536-dim
  ← {embedding: number[1536]}
  → Supabase RPC match_products_hybrid(tekst, embedding, count=8)
  ← top 8 produktów (słowa kluczowe + cosine similarity)
  → wyświetlenie wyników + trackSearchQueryEntered(query, count)
  → kliknięcie produktu → trackProductViewed + trackTimeToFirstProduct
```

### Gift Helper

```
Użytkownik klika ikonę Gift Helper
  → strona /gift-helper
  → wybór nastroju (sleepy / sexy / daily)
    → trackGiftHelperMoodClick(mood)
  → lib/anthropic.ts: nastrój → polskie zapytanie tekstowe
  → POST /functions/v1/embed-openai  {text: zapytanie PL}
    → OpenAI → wektor 1536-dim
  → Supabase RPC match_products_hybrid(tekst, embedding, count=3)
  ← [w razie błędu sieciowego fallback 1: filtr mood w tabeli products]
  ← [w razie błędu fallback 2: POST /api/recommendations → Claude Haiku → wybór ID]
  → wyświetlenie rekomendacji + trackGiftHelperRecommendation
  → kliknięcie produktu → trackProductViewed + trackTimeToFirstProduct
```

### Przepływ analityczny

```
Każde zdarzenie → Amplitude.track(eventName, props)
                → Amplitude Session Replay (nagranie kliku/scrolla)
```

## Routing aplikacji

| Ścieżka | Komponent | Uwagi |
|---|---|---|
| `/` | `Index` | Strona główna: hero, karuzele, edytoriale |
| `/category/:category` | `Category` | Siatka produktów; paginacja 24/str; filtr wg kategorii |
| `/product/:productId` | `ProductDetail` | Galeria, opis, szczegóły, recenzje |
| `/checkout` | `Checkout` | Formularz zamówienia (brak integracji płatności) |
| `/gift-helper` | `GiftHelperPage` | UI wyboru nastroju + rekomendacje |
| `/about/our-story` … | `OurStory` itd. | Strony informacyjne o marce |
| `/privacy-policy` | `PrivacyPolicy` | Polityka prywatności |
| `/terms-of-service` | `TermsOfService` | Regulamin |

---

## Zmienne środowiskowe

| Zmienna | Gdzie używana | Rola |
|---|---|---|
| `VITE_AMPLITUDE_API_KEY` | Frontend (bundle) | Klucz projektu Amplitude |
| `VITE_SUPABASE_URL` | Frontend + skrypty | URL projektu Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend (bundle) | Publishable key Supabase (publiczny, RLS chroni dane) |
| `ANTHROPIC_API_KEY` | Vercel backend only | Klucz Anthropic dla `/api/chat` i `/api/recommendations` |
| `VITE_SUPABASE_SECRET_KEY` | Skrypty lokalne only | Secret key; **nigdy nie trafia do bundlu** |

---

## Hosting i deployment

| Warstwa | Platforma | Sposób uruchomienia |
|---|---|---|
| Frontend (SPA) | Vercel | `npm run build` → `dist/`; auto-deploy z brancha `main` przez GitHub |
| Serverless API | Vercel Functions | `api/recommendations.ts`; deploy razem z frontendem |
| Edge Function embed-openai | Supabase (Deno) | `supabase/functions/embed-openai/`; deploy przez Supabase CLI lub connector |
| Baza danych | Supabase (managed PostgreSQL) | Managed service; bez samodzielnego hostingu |

---

## Otwarte pytania / TODO

- **Supabase Storage**: w kodzie są referencje do URL-i obrazków w `image_url`, ale bucket `ItalicaImages` (z memory) nie jest weryfikowany przez Edge Function ani RLS — [do weryfikacji czy bucket jest publiczny].
- **Checkout bez płatności**: `Checkout.tsx` nie integruje żadnej bramki płatniczej; `Order Completed` jest trackowane, ale zamówienie nie jest persystowane w bazie.
- **RLS**: brak widocznych polityk RLS w repozytorium (nie ma migracji SQL w repo) — polityki muszą być skonfigurowane bezpośrednio w panelu Supabase.
- **Session Replay 100%**: `sampleRate: 1` w `amplitude.ts` oznacza nagrywanie wszystkich sesji — przy wzroście ruchu może przekroczyć limity planu Amplitude.
- **OpenAI**: wyszukiwanie zużywa środki na koncie; funkcja `embed-openai` jest publiczna i przycina tekst do 500 znaków.
