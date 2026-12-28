import { supabase } from '@/lib/supabase';
import type { SearchResult } from '@/hooks/useSemanticSearch';

const EMBED_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/embed-openai`;
const ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

// Bez wektora (np. OpenAI nie odpowiada) baza szuka po samych słowach kluczowych.
async function embedQuery(text: string): Promise<number[] | null> {
  try {
    const res = await fetch(EMBED_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`Embed error: ${res.status}`);
    return (await res.json()).embedding;
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function searchCatalog(query: string, count: number, maxPrice = 0): Promise<SearchResult[]> {
  const { data, error } = await supabase.rpc('match_products_hybrid', {
    query_text: query,
    query_embedding: await embedQuery(query),
    match_count: count,
    max_price: maxPrice > 0 ? maxPrice : null,
  });

  if (error) throw error;
  return data as SearchResult[];
}
