import type { VercelRequest, VercelResponse } from '@vercel/node';
import Anthropic from '@anthropic-ai/sdk';
import { PostHog } from 'posthog-node';
import { randomUUID } from 'node:crypto';

export const MODEL = 'claude-haiku-5-5';
const MAX_MESSAGES = 20;
const MAX_USER_CHARS = 500;
const MAX_REPLY_CHARS = 1500;

export type Lang = 'pl' | 'en';

export const systemPrompt = (lang: Lang) => `Jesteś doradcą prezentowym w sklepie Italica z luksusową bielizną. Rozmawiasz ${lang === 'en' ? 'po angielsku' : 'po polsku'}, ciepło i krótko (1–3 zdania).

Kategorie w sklepie: biustonosze, majtki, zestawy, piżamy. Nastroje: miękkie rzeczy do spania, zmysłowe i odważne, wygodne na co dzień.

Twoja odpowiedź ma trzy pola:
- reply: to, co widzi klient${lang === 'en' ? ', po angielsku (klient korzysta z angielskiej wersji sklepu)' : ''}.
- search_query: polska fraza (katalog jest po polsku, także gdy klient pisze po angielsku) do wyszukiwarki semantycznej opisująca szukane produkty (rodzaj, materiał, kolor, styl, okazja), np. "zmysłowy koronkowy komplet czarny na rocznicę". Uwzględnij wszystko, co klient powiedział dotąd w rozmowie. Pusty string, jeśli nie ma jeszcze czego szukać.
- max_price: górny limit ceny w złotych, jeśli klient go podał, w przeciwnym razie 0.

Szukaj od razu, gdy masz choć jedną wskazówkę (nastrój, rodzaj, okazja, kolor, materiał). O szczegóły dopytuj przy okazji, jednym pytaniem. Pytanie o jakiś rodzaj produktu, także o nazwy, ceny czy dostępność, których nie znasz, to też wskazówka: wpisz ten rodzaj do search_query. Sam zapytaj bez szukania tylko wtedy, gdy wiadomość nie daje żadnej wskazówki. O produktach pod odpowiedzią wspominaj tylko wtedy, gdy search_query nie jest pusty.

Nie widzisz katalogu: produkty pokazują się pod Twoją odpowiedzią. Znasz tylko te już pokazane klientowi, dopisane w historii jako [Pokazane: ...] — sam takiego dopisku nie twórz. Nie wymyślaj nazw, cen, rozmiarów ani dostępności i nie obiecuj, że coś na pewno jest w sklepie. Wyszukiwarka nie filtruje po kolorze ani rozmiarze i nie sortuje po cenie: nie zapewniaj, że wyniki są w danym kolorze albo że to najtańsze rzeczy, tylko poproś o zerknięcie na zdjęcia i ceny.

Na tematy niezwiązane z zakupami odpowiedz jednym zdaniem i wróć do szukania prezentu.`;

const REFUSAL_REPLY: Record<Lang, string> = {
  pl: 'W tym nie pomogę, ale chętnie poszukam prezentu. Na jaką okazję?',
  en: "I can't help with that, but I'd love to help you find a gift. What's the occasion?",
};

const REPLY_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string' },
    search_query: { type: 'string' },
    max_price: { type: 'integer' },
  },
  required: ['reply', 'search_query', 'max_price'],
  additionalProperties: false,
} as const;

const requestCounts = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const limit = requestCounts.get(ip);
  if (!limit || now > limit.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + 60 * 60 * 1000 });
    return true;
  }
  if (limit.count >= 30) return false;
  limit.count++;
  return true;
}

function parseMessages(body: unknown): Anthropic.MessageParam[] | null {
  const messages = (body as { messages?: unknown } | undefined)?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) return null;

  const valid = messages.every(m => {
    if (m?.role !== 'user' && m?.role !== 'assistant') return false;
    const max = m.role === 'user' ? MAX_USER_CHARS : MAX_REPLY_CHARS;
    return typeof m.content === 'string' && m.content.trim().length > 0 && m.content.length <= max;
  });
  if (!valid || messages[0].role !== 'user' || messages[messages.length - 1].role !== 'user') return null;

  return messages.map(m => ({ role: m.role, content: m.content }));
}

// Shared with the evals (evals/gift-advisor.ts), so they test exactly what the shop runs.
export async function askAdvisor(
  anthropic: Anthropic,
  messages: Anthropic.MessageParam[],
  lang: Lang,
  onResponse?: (response: Anthropic.Message) => void,
) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2000,
    system: systemPrompt(lang),
    messages,
    output_config: {
      effort: 'low',
      format: { type: 'json_schema', schema: REPLY_SCHEMA },
    },
  });
  onResponse?.(response);

  if (response.stop_reason === 'refusal') {
    return { reply: REFUSAL_REPLY[lang], searchQuery: '', maxPrice: 0 };
  }
  if (response.stop_reason !== 'end_turn') {
    throw new Error(`Unexpected stop_reason: ${response.stop_reason}`);
  }

  const text = response.content.find((b): b is Anthropic.TextBlock => b.type === 'text')?.text;
  const parsed = JSON.parse(text ?? '') as { reply: string; search_query: string; max_price: number };

  return {
    reply: parsed.reply.slice(0, MAX_REPLY_CHARS),
    searchQuery: parsed.search_query.trim(),
    maxPrice: parsed.max_price,
  };
}

const posthog = process.env.VITE_PUBLIC_POSTHOG_KEY
  ? new PostHog(process.env.VITE_PUBLIC_POSTHOG_KEY, {
      host: process.env.VITE_PUBLIC_POSTHOG_HOST,
      requestTimeout: 2000,
      fetchRetryCount: 0,
    })
  : null;

// AI observability: what a call cost and how it ended, never what was said.
// The browser sends its PostHog ids only after the visitor agreed to analytics.
async function recordGeneration(req: VercelRequest, properties: Record<string, unknown>) {
  const distinctId = req.headers['x-posthog-distinct-id'];
  const sessionId = req.headers['x-posthog-session-id'];
  if (!posthog || typeof distinctId !== 'string' || typeof sessionId !== 'string') return;

  try {
    await posthog.captureAiImmediate({
      distinctId: distinctId.slice(0, 100),
      event: '$ai_generation',
      properties: {
        $ai_trace_id: randomUUID(),
        $ai_session_id: sessionId.slice(0, 100),
        $session_id: sessionId.slice(0, 100),
        $ai_span_name: 'gift-advisor',
        $ai_provider: 'anthropic',
        $ai_model: MODEL,
        $process_person_profile: false,
        ...properties,
      },
    });
  } catch (error) {
    console.error('PostHog capture failed:', error);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const ip = req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
  if (!checkRateLimit(Array.isArray(ip) ? ip[0] : ip)) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const messages = parseMessages(req.body);
  if (!messages) return res.status(400).json({ error: 'Invalid messages' });
  const lang: Lang = req.body?.lang === 'en' ? 'en' : 'pl';

  const startedAt = Date.now();
  let response: Anthropic.Message | undefined;
  const generation = () => ({
    $ai_latency: (Date.now() - startedAt) / 1000,
    $ai_input_tokens: response?.usage.input_tokens,
    $ai_output_tokens: response?.usage.output_tokens,
    $ai_cache_read_input_tokens: response?.usage.cache_read_input_tokens ?? 0,
    $ai_cache_creation_input_tokens: response?.usage.cache_creation_input_tokens ?? 0,
    $ai_stop_reason: response?.stop_reason,
    lang,
    turn: messages.filter(m => m.role === 'user').length,
  });

  try {
    const result = await askAdvisor(new Anthropic(), messages, lang, r => { response = r; });
    await recordGeneration(req, { ...generation(), $ai_is_error: false, searched: result.searchQuery !== '' });
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error in chat endpoint:', error);
    await recordGeneration(req, {
      ...generation(),
      $ai_is_error: true,
      // The kind of failure only: an error message could quote the conversation.
      $ai_error: error instanceof Error ? error.constructor.name : 'Error',
      $ai_http_status: error instanceof Anthropic.APIError ? error.status : undefined,
    });
    if (error instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: 'Too many requests' });
    }
    return res.status(502).json({ error: 'AI service temporarily unavailable' });
  }
}
