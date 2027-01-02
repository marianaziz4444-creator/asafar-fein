// Writes the files in src/data, which the pages are built from. It normally asks the
// database, which answers only with hotels visitors may see. If that fails the build
// stops and the last good version stays online.
// Approved photos are copied into public/photos in two sizes, without hidden details such
// as where they were taken. HOTELS_FILE uses a local file instead; GitHub checks use tests/demo-hotels.json.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import sharp from 'sharp';

const config = JSON.parse(readFileSync('src/supabase.json', 'utf8'));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? config.url;
const key = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? config.publishableKey;

async function ask(name) {
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: key, 'content-type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(15000),
  });
  // The site can be newer than the database for a while, until its update is applied.
  if (response.status === 404 && ['public_videos', 'public_activities'].includes(name)) return [];
  if (!response.ok) throw new Error(`The database answered ${response.status}.`);
  return response.json();
}

async function askPatiently(name) {
  for (const seconds of [2, 5, 15]) {
    try {
      return await ask(name);
    } catch (error) {
      console.warn(`${error.message} Trying again in ${seconds} s.`);
      await new Promise((done) => setTimeout(done, seconds * 1000));
    }
  }
  return ask(name);
}

async function savePhoto({ path, alt, credit }, cover, store = 'hotel-photos') {
  const response = await fetch(`${url}/storage/v1/object/authenticated/${store}/${path}`, {
    headers: { apikey: key },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`The photo store answered ${response.status}.`);
  const original = sharp(Buffer.from(await response.arrayBuffer())).rotate();
  const name = basename(path).replace(/\.\w+$/, '');
  const [src, small] = [`/photos/${name}.webp`, `/photos/${name}-800.webp`];
  await original.clone().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`public${src}`);
  await original.clone().resize({ width: 800, withoutEnlargement: true }).webp({ quality: 74 }).toFile(`public${small}`);
  const share = cover ? `/photos/${name}-share.jpg` : undefined;
  if (share) await original.clone().resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 }).toFile(`public${share}`);
  return { src, small, share, alt, credit };
}

/** A missing photo must not stop a build, because that build may be taking a hotel down. */
async function savePhotos(photos, store) {
  const saved = [];
  for (const photo of photos) {
    try {
      saved.push(await savePhoto(photo, !store && saved.length === 0, store).catch(() => savePhoto(photo, !store && saved.length === 0, store)));
    } catch (error) {
      console.warn(`Photo ${photo.path} was left out: ${error.message}`);
    }
  }
  return saved;
}

/**
 * The picture YouTube shows before a video plays, kept on our side so that visitors see it
 * without calling YouTube. Shorts have a tall one. Facebook does not give its pictures out.
 * A video without a picture still works.
 */
async function savePoster(address) {
  const id = /^https:\/\/www\.youtube\.com\/(?:shorts\/|watch\?v=)([\w-]{11})$/.exec(address)?.[1];
  if (!id) return undefined;
  const names = [...(address.includes('/shorts/') ? ['oardefault'] : []), 'maxresdefault', 'hqdefault'];
  for (const name of names) {
    try {
      const response = await fetch(`https://i.ytimg.com/vi/${id}/${name}.jpg`, { signal: AbortSignal.timeout(15000) });
      if (!response.ok) continue;
      const picture = sharp(Buffer.from(await response.arrayBuffer()));
      await picture.resize({ width: 720, withoutEnlargement: true }).webp({ quality: 76 }).toFile(`public/posters/${id}.webp`);
      return `/posters/${id}.webp`;
    } catch (error) {
      console.warn(`Video picture ${id}/${name}: ${error.message}`);
    }
  }
  console.warn(`Video ${id} has no picture.`);
  return undefined;
}

const file = process.env.HOTELS_FILE;
const hotels = file ? JSON.parse(readFileSync(file, 'utf8')) : await askPatiently('public_hotels');
if (!Array.isArray(hotels)) throw new Error('The database did not answer with a list.');
const destinations = file ? JSON.parse(readFileSync('tests/demo-destinations.json', 'utf8')) : await askPatiently('public_destinations');
const videos = file ? JSON.parse(readFileSync('tests/demo-videos.json', 'utf8')) : await askPatiently('public_videos');
const activities = file ? JSON.parse(readFileSync('tests/demo-activities.json', 'utf8')) : await askPatiently('public_activities');
for (const folder of ['public/photos', 'public/posters']) rmSync(folder, { recursive: true, force: true });
if (!file) {
  for (const folder of ['public/photos', 'public/posters']) mkdirSync(folder, { recursive: true });
  for (const video of videos) video.poster = await savePoster(video.url);
  for (const place of activities) if (place.photo) [place.photo] = await savePhotos([place.photo], 'activity-photos');
  for (const hotel of hotels) if (hotel.photos) hotel.photos = await savePhotos(hotel.photos);
}
mkdirSync('src/data', { recursive: true });
writeFileSync('src/data/hotels.json', JSON.stringify(hotels, null, 2));
writeFileSync('src/data/activities.json', JSON.stringify(activities, null, 2));
writeFileSync('src/data/destinations.json', JSON.stringify(destinations, null, 2));
writeFileSync('src/data/videos.json', JSON.stringify(videos, null, 2));
console.log(`${hotels.length} hotels from ${file ?? 'the database'}.`);
