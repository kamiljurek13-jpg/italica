-- Usunięcie poprzedniego wyszukiwania (gte-small): kolumny products.embedding i funkcji match_products.
--
-- Powrót, gdyby był potrzebny: funkcja Edge `embed` (kod w historii gita), wektory przelicza
-- scripts/generate-embeddings.ts z commita 6cc701c, a w bazie trzeba odtworzyć:
--
--   alter table public.products add column embedding vector(384);
--   create index products_embedding_idx on public.products using hnsw (embedding vector_cosine_ops);
--   create function public.match_products(query_embedding vector, match_threshold double precision default 0.4, match_count integer default 10)
--   returns table (id uuid, name text, category text, price numeric, image_url text, description text, similarity double precision)
--   language sql as $$
--     select id, name, category, price, image_url, description, 1 - (embedding <=> query_embedding) as similarity
--     from products
--     where embedding is not null and 1 - (embedding <=> query_embedding) > match_threshold
--     order by similarity desc
--     limit match_count;
--   $$;

drop function public.match_products(vector, double precision, integer);
alter table public.products drop column embedding;
