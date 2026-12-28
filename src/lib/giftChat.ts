import type { Lang } from '@/context/LanguageContext';
import type { SearchResult } from '@/hooks/useSemanticSearch';
import { postHogHeaders } from './posthog';

export interface ChatEntry {
  role: 'user' | 'assistant';
  content: string;
  products?: SearchResult[];
}

export class ChatError extends Error {
  constructor(public status: number) {
    super(`Chat error: ${status}`);
  }
}

// Has to stay within the limits checked in api/chat.ts.
const MAX_MESSAGES = 20;
const MAX_CHARS = { user: 500, assistant: 1500 };

const toMessage = ({ role, content, products }: ChatEntry) => {
  const shown = products?.length
    ? `\n[Pokazane: ${products.map(p => `${p.name} (${p.price} zł)`).join(', ')}]`
    : '';
  return { role, content: (content + shown).slice(0, MAX_CHARS[role]) };
};

export const askGiftAdvisor = async (
  history: ChatEntry[],
  lang: Lang,
): Promise<{ reply: string; searchQuery: string; maxPrice: number }> => {
  const recent = history.slice(-MAX_MESSAGES);
  const messages = recent.slice(recent.findIndex(m => m.role === 'user')).map(toMessage);

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...postHogHeaders() },
    body: JSON.stringify({ messages, lang }),
  });

  if (!res.ok) throw new ChatError(res.status);
  return res.json();
};
