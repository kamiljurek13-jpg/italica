import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'

const MODEL = 'text-embedding-3-small'
// Funkcja jest publiczna, a każde wywołanie kosztuje: przycinamy tekst zapytania.
const MAX_QUERY_CHARS = 500
// Jedno wywołanie przelicza tylko część katalogu, żeby zmieścić się w limicie CPU.
const BACKFILL_LIMIT = 300
const BATCH = 100

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: corsHeaders })

async function embed(input: string[]): Promise<number[][]> {
  const res = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
    },
    body: JSON.stringify({ model: MODEL, input }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${body.error?.code ?? body.error?.type}`)
  return body.data.map((d: { embedding: number[] }) => d.embedding)
}

// Dopisuje wektory tylko produktom, które ich jeszcze nie mają, więc można wołać wielokrotnie.
async function backfill() {
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  const done = new Set<string>()
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from('product_embeddings')
      .select('product_id')
      .order('product_id')
      .range(from, from + 999)
    if (error) throw error
    data.forEach((r) => done.add(r.product_id))
    if (data.length < 1000) break
  }

  const missing: Record<string, unknown>[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from('products')
      .select('id, name, description, category, mood, family')
      .order('id')
      .range(from, from + 999)
    if (error) throw error
    missing.push(...data.filter((p) => !done.has(p.id)))
    if (data.length < 1000) break
  }

  const todo = missing.slice(0, BACKFILL_LIMIT)
  for (let i = 0; i < todo.length; i += BATCH) {
    const batch = todo.slice(i, i + BATCH)
    const vectors = await embed(
      batch.map((p) =>
        [p.name, p.description, p.category, (p.mood as string[] | null)?.join(' '), p.family]
          .filter(Boolean)
          .join('. '),
      ),
    )
    const { error } = await supabase
      .from('product_embeddings')
      .upsert(batch.map((p, k) => ({ product_id: p.id, embedding: vectors[k] })))
    if (error) throw error
  }

  return { embedded: todo.length, remaining: missing.length - todo.length }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (!Deno.env.get('OPENAI_API_KEY')) return json({ error: 'OPENAI_API_KEY is not set' }, 503)

  try {
    const { text, action } = await req.json()

    if (action === 'backfill') return json(await backfill())

    if (!text || typeof text !== 'string') return json({ error: 'text is required' }, 400)
    const [embedding] = await embed([text.slice(0, MAX_QUERY_CHARS)])
    return json({ embedding })
  } catch (err) {
    console.error('Embed error:', err)
    return json({ error: 'Embedding failed' }, 502)
  }
})
