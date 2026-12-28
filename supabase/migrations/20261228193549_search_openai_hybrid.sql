-- Wyszukiwanie hybrydowe: słownik PL/EN dla konkretnych cech + wektory OpenAI (text-embedding-3-small).
-- Osobna tabela, żeby nie ruszać `products` (frontend pobiera z niej wszystkie kolumny).

create table public.product_embeddings (
  product_id uuid primary key references public.products (id) on delete cascade,
  embedding vector(1536) not null,
  updated_at timestamptz not null default now()
);

alter table public.product_embeddings enable row level security;
create policy "Public read" on public.product_embeddings for select using (true);

create function public.match_products_hybrid(
  query_text text,
  query_embedding vector(1536) default null,
  match_count integer default 8,
  max_price numeric default null,
  min_similarity double precision default 0.2
)
returns table (
  id uuid, name text, category text, price numeric, image_url text, description text,
  similarity double precision
)
language sql
stable
set search_path = public
as $$
  -- q: czy zapytanie mówi o tej cesze, d: czy produkt ją ma. Waga 2 to rodzaj produktu.
  with concepts (weight, category, q, d) as (
    values
      (2, null, 'biustonosz|stanik|\ybra\y|bralet', 'biustonosz|stanik|\ybra\y|bralet'),
      (2, null, 'majtk|\yfigi\y|panties|knickers|briefs|underwear', 'majtk|\yfigi\y|panty|brief|string|thong'),
      (2, null, 'string|thong', 'string|thong'),
      (2, null, 'brazyl|brazil|cheeky', 'brazyl|brazil|cheeky'),
      (2, null, 'pi[żz]am|pyjama|pajama', 'pi[żz]am|pyjama|pajama'),
      (2, null, 'koszul\S* nocn|nocn\S* koszul|halk|nightgown|nightie|\yslip\y', 'koszulk|koszul\S* nocn|halk|\yslip\y|chemise|babydoll|nightgown'),
      (2, null, 'szlafrok|\yrobe\y|kimono', 'szlafrok|\yrobe\y|kimono'),
      (2, null, '\ybody\y|bodysuit|teddy', '\ybody\y|bodysuit|teddy'),
      (2, null, '[gk]orset|corset|bustier', '[gk]orset|corset|bustier'),
      (2, 'zestawy', 'komplet|zestaw|\yset\y', 'komplet|zestaw|\yset\y'),
      (1, null, 'koronk|\ylace\y', 'koronk|\ylace\y'),
      (1, null, 'satyn|satin', 'satyn|satin'),
      (1, null, 'jedwab|\ysilk', 'jedwab(?!ist)|\ysilk'),
      (1, null, 'modal', '\ymodal'),
      (1, null, 'bawełn|bawelni|cotton', 'bawełn|cotton'),
      (1, null, 'bezszw|bez szw|seamless', 'bezszw|seamless|bez (widocznych )?szw|no[- ]show'),
      (1, null, 'push[- ]?up', 'push[- ]?up'),
      (1, null, 'bez fiszbin|bezfiszbin|bez drut|wireless|wire-?free', 'bez fiszbin|bezfiszbin|bez drut|wireless|wire-?free'),
      (1, null, '(?<!bez )fiszbin|underwire', '(?<!bez )fiszbin|underwire|drucian'),
      (1, null, 'bez rami[ąa]cz|strapless', 'bez ramiącz|bezramiącz|strapless|odpinan\S* ramiącz'),
      (1, null, 'sportow|sports?\y', 'sportow|\ysport'),
      (1, null, 'wysok\S* (stan|tali)|high[- ]?(waist|rise)', 'wysok\S* (stan|tali)|high[- ]?(waist|rise|leg)'),
      (1, null, 'wyszczupl|modeluj|shaping|shapewear', 'wyszczupl|modeluj|rzeźbi|shap|sculpt'),
      (1, null, 'podwi[ąa]z|poń?czoch|garter|suspender', 'podwiąz|pończoch|garter'),
      (1, null, 'mi[ęe]kk|\ysoft', 'miękk|\ysoft')
  ),
  asked as (
    select * from concepts c where lower(left(query_text, 500)) ~ c.q
  ),
  scored as (
    select
      p.id, p.name, p.category, p.price, p.image_url, p.description,
      1 - (e.embedding <=> query_embedding) as similarity,
      coalesce((
        select sum(a.weight * case
          when lower(p.name) ~ a.d then 1.0
          when p.category = a.category then 0.8
          when lower(p.description) ~ a.d then case when a.weight = 2 then 0.3 else 0.7 end
          when a.weight = 1 and lower(coalesce((
            select string_agg(x ->> 'value', ' ')
            from jsonb_array_elements(case when jsonb_typeof(p.details) = 'array' then p.details else '[]'::jsonb end) x
          ), '')) ~ a.d then 0.4
          else 0
        end)
        from asked a
      ), 0) as lexical
    from products p
    left join product_embeddings e on e.product_id = p.id
    where max_price is null or p.price <= max_price
  )
  select s.id, s.name, s.category, s.price, s.image_url, s.description, coalesce(s.similarity, 0)::double precision
  from scored s
  where s.lexical > 0 or s.similarity > min_similarity
  order by s.lexical + coalesce(s.similarity, 0) desc, s.id
  limit least(greatest(match_count, 1), 50);
$$;
