import { supabase } from '@/lib/supabase';
import { searchCatalog } from '@/lib/search';
import type { SearchResult } from '@/hooks/useSemanticSearch';

const MOOD_QUERIES: Record<string, string> = {
  sleepy: 'miękka bielizna do spania piżama wygodna relaks',
  sexy: 'zmysłowa bielizna seksowna odważna przyciągająca wzrok',
  daily: 'wygodna codzienna bielizna casualowa zapominasz że masz na sobie',
};

export const searchProducts = (query: string, maxPrice = 0): Promise<SearchResult[]> =>
  searchCatalog(query, 3, maxPrice);

export const getProductRecommendations = async (mood: string): Promise<SearchResult[]> => {
  const query = MOOD_QUERIES[mood] ?? mood;

  try {
    const results = await searchProducts(query);
    // Bez wektora fraza nastroju zwykle nie trafia w żadne słowo kluczowe.
    if (!results.length) throw new Error('No results');
    return results;
  } catch (err) {
    console.error('Recommendations error, falling back to mood filter:', err);

    const { data } = await supabase
      .from('products')
      .select('id, name, description, price, image_url, category')
      .contains('mood', [mood])
      .limit(3);

    return (data ?? []).map(p => ({ ...p, similarity: 0 })) as SearchResult[];
  }
};
