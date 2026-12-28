// Jakość wyszukiwarki na zestawie z search-cases.ts. Tylko odczyt z bazy.
// Uruchomienie: npx tsx scripts/eval-search.ts [--verbose] [--old]
// --old mierzy poprzednią wyszukiwarkę (gte-small), dopóki jest w bazie.
import * as path from 'path';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { CASES, DESCRIPTIVE, HOLDOUT, type CatalogProduct, type SearchCase } from './search-cases';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL!;
const KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
const VERBOSE = process.argv.includes('--verbose');

const supabase = createClient(SUPABASE_URL, KEY);

export async function loadCatalog(): Promise<CatalogProduct[]> {
  const rows: CatalogProduct[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from('products')
      .select('id, name, category, price, description, family, mood, details')
      .order('id')
      .range(from, from + 999);
    if (error) throw error;
    rows.push(...(data as CatalogProduct[]));
    if (data.length < 1000) return rows;
  }
}

export async function embed(text: string, fn = 'embed'): Promise<number[]> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/${fn}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(`Embed error: ${res.status}`);
  return (await res.json()).embedding;
}

// Dokładnie to, co robi wyszukiwarka w nagłówku (src/lib/search.ts).
async function currentSearch(query: string): Promise<string[]> {
  const { data, error } = await supabase.rpc('match_products_hybrid', {
    query_text: query,
    query_embedding: await embed(query, 'embed-openai'),
    match_count: 8,
  });
  if (error) throw error;
  return (data as { id: string }[]).map(p => p.id);
}

async function oldSearch(query: string): Promise<string[]> {
  const { data, error } = await supabase.rpc('match_products', {
    query_embedding: await embed(query),
    match_threshold: 0.4,
    match_count: 8,
  });
  if (error) throw error;
  return (data as { id: string }[]).map(p => p.id);
}

export async function evaluate(
  search: (query: string) => Promise<string[]>,
  catalog: CatalogProduct[],
  cases: SearchCase[] = CASES,
) {
  const byId = new Map(catalog.map(p => [p.id, p]));
  const results = [];
  for (const c of cases) {
    const total = catalog.filter(c.relevant).length;
    const ids = await search(c.query);
    const hits = ids.map(id => c.relevant(byId.get(id)!));
    const precision = (k: number) => hits.slice(0, k).filter(Boolean).length / Math.min(k, total);
    const first = hits.indexOf(true);
    results.push({
      key: c.key,
      lang: c.lang,
      query: c.query,
      relevantInCatalog: total,
      returned: ids.length,
      p3: precision(3),
      p8: precision(8),
      mrr: first < 0 ? 0 : 1 / (first + 1),
      top: ids.slice(0, 8).map((id, i) => `${hits[i] ? '+' : '-'} ${byId.get(id)!.name}`),
    });
  }
  return results;
}

export function report(results: Awaited<ReturnType<typeof evaluate>>) {
  console.table(
    results.map(r => ({
      zapytanie: r.query,
      trafne_w_katalogu: r.relevantInCatalog,
      zwrocone: r.returned,
      'P@3': r.p3.toFixed(2),
      'P@8': r.p8.toFixed(2),
    })),
  );
  const avg = (rs: typeof results, f: (r: (typeof results)[number]) => number) =>
    (rs.reduce((s, r) => s + f(r), 0) / rs.length).toFixed(2);
  console.table(
    Object.fromEntries(
      (['pl', 'en', 'razem'] as const).map(lang => {
        const rs = results.filter(r => lang === 'razem' || r.lang === lang);
        return [lang, {
          zapytan: rs.length,
          'P@3': avg(rs, r => r.p3),
          'P@8': avg(rs, r => r.p8),
          MRR: avg(rs, r => r.mrr),
          'bez wyników': rs.filter(r => r.returned === 0).length,
          'zero trafnych': rs.filter(r => r.p8 === 0).length,
        }];
      }),
    ),
  );
}

if (process.argv[1]?.endsWith('eval-search.ts')) {
  const search = process.argv.includes('--old') ? oldSearch : currentSearch;
  const catalog = await loadCatalog();
  console.log(`Produktów w katalogu: ${catalog.length}`);
  for (const [label, cases] of [['główny', CASES], ['kontrolny', HOLDOUT], ['opisowy', DESCRIPTIVE]] as const) {
    console.log(`\nZestaw ${label}`);
    const results = await evaluate(search, catalog, cases);
    report(results);
    if (VERBOSE) for (const r of results) console.log(`\n## ${r.query}\n${r.top.join('\n')}`);
  }
}
