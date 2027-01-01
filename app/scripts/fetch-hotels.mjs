// Writes src/data/hotels.json, which the pages are built from. It normally asks the
// database, which answers only with hotels visitors may see. If that fails the build
// stops and the last good version stays online.
// HOTELS_FILE uses a local file instead; GitHub checks use tests/demo-hotels.json.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const config = JSON.parse(readFileSync('src/supabase.json', 'utf8'));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? config.url;
const key = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? config.publishableKey;

async function ask() {
  const response = await fetch(`${url}/rest/v1/rpc/public_hotels`, {
    method: 'POST',
    headers: { apikey: key, 'content-type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`The database answered ${response.status}.`);
  const hotels = await response.json();
  if (!Array.isArray(hotels)) throw new Error('The database did not answer with a list.');
  return hotels;
}

async function askPatiently() {
  for (const seconds of [2, 5, 15]) {
    try {
      return await ask();
    } catch (error) {
      console.warn(`${error.message} Trying again in ${seconds} s.`);
      await new Promise((done) => setTimeout(done, seconds * 1000));
    }
  }
  return ask();
}

const file = process.env.HOTELS_FILE;
const hotels = file ? JSON.parse(readFileSync(file, 'utf8')) : await askPatiently();
mkdirSync('src/data', { recursive: true });
writeFileSync('src/data/hotels.json', JSON.stringify(hotels, null, 2));
console.log(`${hotels.length} hotels from ${file ?? 'the database'}.`);
