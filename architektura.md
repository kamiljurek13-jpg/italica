# Architektura systemu — Italica

Stan na 28 grudnia 2026.

## Przegląd systemu

Italica to projekt edukacyjny do rozwijania konwersacyjnego wyszukiwania AI. Wygląda jak sklep z luksusową bielizną, ale niczego nie sprzedaje: koszyk i kasa to demonstracja, nie ma kont, płatności ani zapisywanych zamówień.

Produkty można znaleźć na dwa sposoby: wyszukiwarką w nagłówku albo z Doradcą prezentów (przycisk nastroju lub rozmowa). Interfejs ma wersję polską i angielską (domyślnie polską).

- **Frontend:** SPA (PWA) w React, hostowana na Vercel.
- **Dane i wyszukiwanie:** Supabase (PostgreSQL + pgvector), wektory z OpenAI.
- **Rozmowa:** Claude Haiku przez funkcję serverless na Vercel.
- **Analityka:** Amplitude i PostHog, tylko po zgodzie użytkownika.

---

## Diagram architektury

```mermaid
flowchart TD
    Browser["Przeglądarka (React SPA)"]
    Vercel["Vercel (hosting + CDN)\ndist/ — statyczny build PWA"]
    ChatAPI["Vercel Function\n/api/chat"]
    Anthropic["Anthropic API\nclaude-haiku-5-5"]
    EdgeFn["Supabase Edge Function\nembed-openai (Deno)"]
    OpenAI["OpenAI API\ntext-embedding-3-small"]
    DB["Supabase PostgreSQL\nproducts + product_embeddings\nmatch_products_hybrid"]
    Storage["Supabase Storage\nbucket ItalicaImages"]
    Amplitude["Amplitude (USA)\nzdarzenia"]
    PostHog["PostHog (UE)\nzdarzenia, nagrania, AI observability"]

    Vercel -->|"pliki strony"| Browser
    Browser -->|"wiadomości + język"| ChatAPI
    ChatAPI --> Anthropic
    ChatAPI -->|"reply, searchQuery, maxPrice"| Browser
    Browser -->|"tekst zapytania"| EdgeFn
    EdgeFn --> OpenAI
    EdgeFn -->|"wektor 1536"| Browser
    Browser -->|"RPC: tekst + wektor + limit ceny"| DB
    DB -->|"produkty"| Browser
    Storage -->|"zdjęcia"| Browser
    Browser -.->|"po zgodzie"| Amplitude
    Browser -.->|"po zgodzie"| PostHog
    ChatAPI -.->|"po zgodzie: model, tokeny, czas"| PostHog
```

---

## Komponenty

| Komponent | Plik / ścieżka | Odpowiedzialność |
|---|---|---|
| **SPA** | `src/` | React 18, TypeScript, Vite, Tailwind, shadcn/ui |
| **Router** | `src/App.tsx` | react-router-dom v6 |
| **Języki PL/EN** | `src/context/LanguageContext.tsx` | Wybór języka, `t(pl, en)`; etykiety kategorii w `src/lib/categories.ts` |
| **Wyszukiwarka w nagłówku** | `src/components/header/Navigation.tsx`, `src/hooks/useSemanticSearch.ts` | 400 ms debounce, od 3 znaków, 8 wyników |
| **Wyszukiwanie w katalogu** | `src/lib/search.ts` | `embed-openai` → RPC `match_products_hybrid`; bez wektora same słowa kluczowe |
| **Doradca — UI** | `src/components/GiftHelper.tsx` | Przyciski nastrojów i rozmowa |
| **Doradca — nastroje** | `src/lib/anthropic.ts` | Nastrój → stałe polskie zapytanie → 3 produkty (nazwa pliku historyczna) |
| **Doradca — rozmowa** | `src/lib/giftChat.ts` | Wywołanie `/api/chat` |
| **API Chat** | `api/chat.ts` | Claude Haiku: odpowiedź, zapytanie po polsku, limit ceny; 30 wiadomości / IP / godz. |
| **API Recommendations** | `api/recommendations.ts` | Starszy endpoint; **strona go już nie wywołuje**, ale nadal jest wdrażany |
| **Zgoda** | `src/context/ConsentContext.tsx`, `src/components/ConsentBanner.tsx`, `src/lib/consent.ts` | Pop-up, zapis decyzji, „Ustawienia cookies” w stopce |
| **Analityka** | `src/lib/analytics.ts`, `amplitude.ts`, `posthog.ts`, `browserData.ts` | Start i stop obu narzędzi, zdarzenia, usuwanie ich danych |
| **Koszyk** | `src/context/CartContext.tsx` | React Context + localStorage; pusty w nowej sesji |
| **Produkty** | `src/hooks/useProducts.ts` | TanStack Query; 24 na stronę w kategorii |
| **Strony prawne** | `src/pages/PrivacyPolicy.tsx`, `TermsOfService.tsx`, `src/components/LegalPage.tsx` | Polityka prywatności i regulamin, PL i EN |

---

## Dane

### Supabase — PostgreSQL + pgvector

Tabela `products` (1026 rekordów):

| Kolumna | Typ | Rola |
|---|---|---|
| `id` | uuid | klucz główny |
| `name`, `description` | text | po polsku |
| `category` | text | `biustonosze \| majtki \| zestawy \| piżamy` |
| `price` | numeric | cena w PLN |
| `image_url` | text | zdjęcie w Supabase Storage (`ItalicaImages`, publiczny bucket) |
| `color` | text\|null | kolor |
| `mood` | text[] | `sleepy \| sexy \| daily` |
| `sku`, `family` | text\|null | numer i linia produktu |
| `rating` | numeric\|null | ocena |
| `details`, `reviews` | jsonb\|null | specyfikacja i opinie |
| `embedding` | vector(384) | poprzedni wektor `gte-small`, do usunięcia (patrz TODO) |
| `created_at` | timestamptz | czas dodania |

Tabela `product_embeddings`: `product_id`, `embedding vector(1536)`, `updated_at`; wektor ma każdy produkt.

Na obu tabelach jest włączone RLS z jedną polityką: publiczny odczyt.

**Pochodzenie danych:** zbiór z Kaggle z ofertą Victoria's Secret. Polskie nazwy, opisy i ceny wygenerował na tej podstawie Claude. Projekt nie jest powiązany z marką.

### Przeglądarka

| Klucz | Magazyn | Zawartość |
|---|---|---|
| `italica-cart` | localStorage | Koszyk |
| `italica-session` | sessionStorage | Znacznik sesji (reset koszyka) |
| `italica_lang` | localStorage | Język |
| `italica_consent_v2` | localStorage | Decyzja o analityce |
| `italica_gift_chat` | sessionStorage | Rozmowa z Doradcą |
| `AMP*`, `ph_*` | cookies / storage | Amplitude i PostHog, tylko po zgodzie |

---

## Wyszukiwanie

`match_products_hybrid` łączy dwa sygnały:

1. **Słownik PL/EN** dla konkretnych cech (rodzaj, materiał, krój): punkty za trafienie w nazwie, kategorii, opisie lub specyfikacji.
2. **Podobieństwo wektorów** (cosine) z `text-embedding-3-small`.

Produkt trafia do wyników, gdy ma punkty ze słownika albo podobieństwo powyżej 0,2; sortowanie po sumie obu. Limit ceny filtruje wyniki, **sortowania po cenie nie ma**, nie ma też filtra po kolorze ani rozmiarze.

```
Zapytanie (≥3 znaki)
  → POST /functions/v1/embed-openai {text}   (tekst przycinany do 500 znaków)
  → RPC match_products_hybrid(query_text, query_embedding, match_count, max_price)
  → wyniki
```

---

## Doradca prezentów

**Przycisk nastroju** (bez Anthropic): stałe zapytanie dla `sleepy` / `sexy` / `daily` → wyszukiwanie w katalogu → 3 produkty. Gdy się nie uda albo nic nie wróci, filtr po kolumnie `mood`.

**Rozmowa:**

```
Wiadomość
  → POST /api/chat {messages, lang}          (maks. 20 wiadomości, 500 znaków od klienta)
    → claude-haiku-5-5, structured output, effort low
  ← {reply, searchQuery, maxPrice}
  → gdy searchQuery niepuste: wyszukiwanie w katalogu, 3 produkty
```

Doradca nie widzi katalogu. Nazwy i ceny pokazanych produktów wracają do niego w historii rozmowy.

---

## Analityka i zgoda

Przed zgodą i po odmowie żadne z narzędzi nie jest uruchamiane. Wycofanie zgody zatrzymuje je, usuwa ich dane z przeglądarki i przeładowuje stronę.

| Narzędzie | Co dostaje |
|---|---|
| **Amplitude** | Wszystkie zdarzenia: nawigacja, wyszukiwarka (z treścią zapytania), produkty, koszyk, udawane zamówienia, Doradca (bez treści czatu) |
| **PostHog (UE)** | Zdarzenia Doradcy, produktów i koszyka, odsłony, nagrania sesji (z zamaskowanymi tekstami i polami), `$ai_generation` z `/api/chat` (model, tokeny, czas, błąd; bez treści) |

Autocapture w PostHogu jest wyłączone. Serwer zapisuje `$ai_generation` tylko wtedy, gdy przeglądarka przysłała identyfikatory PostHoga, czyli po zgodzie.

---

## Jakość: evals i pomiary

| Co | Jak uruchomić | Uwagi |
|---|---|---|
| **Evals Doradcy** | `npm run eval` | 10 syntetycznych rozmów, sędzia `claude-opus-5-6`; wyniki w PostHogu (Evaluations → Offline evals). Szczegóły: `evals/README.md` |
| **Jakość wyszukiwarki** | `npx tsx scripts/eval-search.ts` | Zestaw z `scripts/search-cases.ts`, tylko odczyt |

Evals uruchamia się ręcznie, lokalnie; nie ma CI.

---

## Skrypty danych

| Skrypt | Rola |
|---|---|
| `scripts/seed-products.ts` | Import z datasetu Kaggle przez Claude Batch API (**czyści tabelę `products`**) |
| `scripts/generate-details.ts` | Specyfikacje i opinie produktów |
| `scripts/backfill-rating-family.ts` | Oceny i linie produktów |
| `scripts/migrate-images.ts` | Przeniesienie zdjęć do Supabase Storage |
| `scripts/generate-embeddings.ts` | Dopisuje brakujące wektory przez `embed-openai` |

---

## Routing

| Ścieżka | Komponent |
|---|---|
| `/` | `Index` |
| `/category/:category` | `Category` |
| `/product/:productId` | `ProductDetail` |
| `/checkout` | `Checkout` (demonstracja, nic nie wysyła) |
| `/gift-helper` | `GiftHelperPage` |
| `/about/our-story`, `/about/sustainability`, `/about/size-guide`, `/about/customer-care`, `/about/store-locator` | strony informacyjne |
| `/privacy-policy`, `/terms-of-service` | strony prawne |
| `*` | `NotFound` |

`vercel.json` przekierowuje wszystko poza `/api/` na `index.html`, więc linki do podstron działają.

---

## Zmienne środowiskowe

| Zmienna | Gdzie | Rola |
|---|---|---|
| `VITE_SUPABASE_URL` | przeglądarka, funkcje, skrypty | URL projektu |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | przeglądarka, funkcje, skrypty | Klucz publiczny |
| `VITE_AMPLITUDE_API_KEY` | przeglądarka | Amplitude |
| `VITE_PUBLIC_POSTHOG_KEY`, `VITE_PUBLIC_POSTHOG_HOST` | przeglądarka, `/api/chat` | PostHog (publiczny token) |
| `ANTHROPIC_API_KEY` | funkcje Vercel, skrypty, evals | Claude |
| `OPENAI_API_KEY` | sekrety Edge Functions w Supabase | Wektory |
| `POSTHOG_PROJECT_SECRET_API_KEY` | tylko `.env.local` | Wysyłka wyników evals |
| `VITE_SUPABASE_SECRET_KEY` | tylko skrypty lokalne | Zapis do bazy; nie może trafić do bundla |

Lokalnie zmienne są w `.env.local` (poza gitem), wzór w `.env.example`. W `npm run dev` funkcję `/api/chat` obsługuje Vite (`vite.config.ts`).

---

## Hosting i wdrażanie

| Warstwa | Platforma | Wdrażanie |
|---|---|---|
| SPA i `api/` | Vercel | Automatycznie z GitHuba: `main` → produkcja, `sandbox` → podgląd |
| Edge Functions | Supabase | Ręcznie (CLI lub connector) |
| Baza i Storage | Supabase | Migracje w `supabase/migrations/` |

Supabase jest **wspólne dla produkcji i podglądu**: zmiana w bazie lub funkcji działa od razu na żywej stronie.

---

## Otwarte sprawy / TODO

- **Stare wyszukiwanie:** po sprawdzeniu produkcji usunąć kolumnę `products.embedding`, funkcję SQL `match_products` i Edge Function `embed`.
- **`api/recommendations.ts`:** publiczny endpoint, z którego strona już nie korzysta, a który wywołuje Anthropic na koszt projektu. Do usunięcia.
- **Limity kosztów:** limit w `/api/chat` jest liczony per IP i per instancja funkcji, a `embed-openai` nie ma żadnego. Pilnować limitów po stronie Anthropic i OpenAI.
- **Opisowe zapytania:** wyszukiwarka radzi sobie z nimi słabiej niż z nazwanymi cechami, zwłaszcza po angielsku.
- **Schemat bazy:** w repo jest tylko migracja wyszukiwania; tabela `products` i jej RLS nie mają migracji.
- **Analityka wyszukiwarki:** może zapisać „0 wyników”, zanim wyniki zdążą przyjść.
