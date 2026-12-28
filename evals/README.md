# Evals Doradcy prezentów

Offline evals: 10 syntetycznych rozmów przechodzi przez ten sam kod co `api/chat.ts`, a wyniki trafiają do PostHoga (projekt Italica, EU). Nie ma tu treści prawdziwych rozmów.

```bash
npm --prefix evals install
```

```bash
npm run eval
```

W `.env.local` (poza gitem) potrzebne są:

- `ANTHROPIC_API_KEY` — Doradca (Haiku) i sędzia (Opus),
- `POSTHOG_PROJECT_SECRET_API_KEY` — bez niego wyniki są tylko w terminalu. Klucz tworzy się w ustawieniach projektu w PostHogu (Project secret API keys) z zakresami `llm_analytics:write` i `offline_evaluation_ingestion:write`.

| Ocena | Jak liczona |
|---|---|
| maksymalna cena | kod |
| decyzja o szukaniu | kod |
| treść zapytania (po polsku, o właściwej rzeczy) | sędzia LLM |
| język odpowiedzi | sędzia LLM |
| bez zmyślania | sędzia LLM |
| trzyma się roli | sędzia LLM |

Osobny `package.json` jest dlatego, że `@posthog/ai` wymaga nowszego SDK Anthropic niż aplikacja.

Treść przypadków i odpowiedzi PostHog usuwa po 30 dniach; same oceny zostają.
