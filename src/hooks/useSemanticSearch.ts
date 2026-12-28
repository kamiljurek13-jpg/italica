import { useQuery } from '@tanstack/react-query';
import { searchCatalog } from '@/lib/search';
import type { ProductCategory } from '@/types/product';

export interface SearchResult {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  image_url: string;
  description: string;
  similarity: number;
}

export function useSemanticSearch(query: string) {
  return useQuery<SearchResult[]>({
    queryKey: ['semanticSearch', query],
    queryFn: () => searchCatalog(query, 8),
    enabled: query.trim().length >= 3,
    staleTime: 5 * 60 * 1000,
  });
}
