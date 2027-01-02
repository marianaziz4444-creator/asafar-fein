// Fails if anything about a hidden hotel, or a secret, reached the built site.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2] ?? 'out';
const hotels = JSON.parse(readFileSync('src/data/hotels.json', 'utf8'));
const videos = JSON.parse(readFileSync('src/data/videos.json', 'utf8'));
const files = readdirSync(root, { recursive: true })
  .map((f) => join(root, f))
  .filter((f) => statSync(f).isFile());
const paths = files.map((f) => relative(root, f));
const pages = files.filter((f) => /\.(html|txt|js|json|xml|css)$/.test(f)).map((f) => [f, readFileSync(f, 'utf8')]);
const problems = [];

// Looks for real keys, not for the words: the Supabase library itself mentions "sb_secret_".
function hasSecret(text) {
  if (/sb_secret_[\w-]{8,}|sbp_[0-9a-f]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY/.test(text)) return true;
  return [...text.matchAll(/eyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g)].some(([, body]) =>
    /"role"\s*:\s*"service_role"/.test(Buffer.from(body, 'base64url').toString()),
  );
}

const live = hotels.filter((h) => paths.includes(join('hotels', h.slug, 'index.html')));
for (const hotel of hotels) {
  if (hotel.publication === 'published' && hotel.verification === 'verified') continue;
  if (live.includes(hotel)) problems.push(`${hotel.slug}: has a page`);
  for (const [file, text] of pages) {
    for (const { hotel: slug, title } of videos) if (slug === hotel.slug && text.includes(title)) problems.push(`${slug}: its video is in ${file}`);
    if (text.includes(hotel.slug) || text.includes(hotel.name)) problems.push(`${hotel.slug}: mentioned in ${file}`);
  }
}
for (const [file, text] of pages) {
  if (hasSecret(text)) problems.push(`possible secret in ${file}`);
}
for (const [file, text] of pages.filter(([f]) => f.endsWith('.html'))) {
  const single = [...text.matchAll(/(?:href|src)="(\/[^"#?]*)/g)].map(([, address]) => address);
  const sets = [...text.matchAll(/srcSet="([^"]*)"/gi)].flatMap(([, set]) => set.split(',').map((one) => one.trim().split(' ')[0]));
  for (const href of [...single, ...sets]) {
    const target = href.endsWith('/') ? `${href}index.html` : href;
    if (!paths.includes(target.slice(1))) problems.push(`broken link ${href} in ${file}`);
  }
}

// Every page needs its own title, description and fixed address; the sitemap may list only pages that exist and may be found.
const read = (text, pattern) => pattern.exec(text)?.[1] ?? '';
const titles = new Map();
const hidden = new Set();
for (const [file, text] of pages.filter(([f]) => f.endsWith('index.html') && !/(admin|404|_not-found|hotels\/none)\/index/.test(f))) {
  const [title, description, address] = [/<title>([^<]*)</, /<meta name="description" content="([^"]*)"/, /<link rel="canonical" href="([^"]*)"/].map((p) => read(text, p));
  if (!title || !description || !text.includes('property="og:image"')) problems.push(`${file}: title, description or sharing picture is missing`);
  if (titles.has(title)) problems.push(`${file}: same title as ${titles.get(title)}`);
  titles.set(title, file);
  const path = `/${relative(root, file).replace(/index\.html$/, '')}`;
  if (!address.endsWith(path) || new URL(address).pathname !== path) problems.push(`${file}: canonical is ${address}`);
  if (/(favourites|compare)\/index/.test(file)) hidden.add(path);
  const picture = new URL(read(text, /property="og:image" content="([^"]*)"/) || 'x:').pathname;
  if (!paths.includes(picture.slice(1))) problems.push(`${file}: no sharing picture ${picture}`);
}
const listed = [...readFileSync(join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]*)</g)].map(([, loc]) => new URL(loc).pathname);
for (const path of listed) if (!paths.includes(`${path}index.html`.slice(1)) || hidden.has(path)) problems.push(`sitemap lists ${path}`);
for (const hotel of live) if (!listed.includes(`/hotels/${hotel.slug}/`)) problems.push(`sitemap misses ${hotel.slug}`);

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${live.length} public hotels, ${hotels.length - live.length} hidden, ${pages.length} files checked.`);
