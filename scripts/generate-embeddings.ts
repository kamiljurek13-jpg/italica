// Przelicza embeddingi produktów, którym ich brakuje (tabela product_embeddings).
// Robi to Edge Function embed-openai, więc nie trzeba tu klucza OpenAI ani klucza serwisowego.
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const URL = `${process.env.VITE_SUPABASE_URL}/functions/v1/embed-openai`;
const KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;

async function main() {
  for (;;) {
    const res = await fetch(URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({ action: 'backfill' }),
    });
    if (!res.ok) throw new Error(`Backfill error ${res.status}: ${await res.text()}`);

    const { embedded, remaining } = await res.json();
    console.log(`Przeliczone: ${embedded}, zostało: ${remaining}`);
    if (remaining === 0 || embedded === 0) return;
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
