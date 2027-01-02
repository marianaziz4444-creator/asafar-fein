import { normalizeArabic } from './arabic';
import type { Filters } from './search';

export type Source = 'direct' | 'facebook' | 'instagram' | 'google' | 'youtube' | 'tiktok' | 'other';

const SITES: [RegExp, Source][] = [
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/, 'facebook'],
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/, 'google'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
  [/(^|\.)tiktok\.com$/, 'tiktok'],
];

/** Only which kind of site a visit came from, never the address. Undefined when it came from this site. */
export function sourceOf(referrer: string, here: string): Source | undefined {
  if (!referrer) return 'direct';
  let host: string;
  try {
    host = new URL(referrer).hostname;
  } catch {
    return 'other';
  }
  if (host === here) return undefined;
  return SITES.find(([pattern]) => pattern.test(host))?.[1] ?? 'other';
}

const PAGES = new Set(['hotels', 'destinations', 'compare', 'favourites', 'videos', 'about', 'how-we-verify']);

/** What to count for an address. The database knows the same names. */
export function pageEvents(pathname: string): [event: string, subject: string][] {
  const [first, second] = pathname.split('/').filter(Boolean);
  if (!first) return [['page', 'home']];
  if (first === 'hotels' && second) return [['page', 'hotel'], ['hotel', second]];
  if (first === 'destinations' && second) return [['page', second]];
  return PAGES.has(first) ? [['page', first]] : [];
}

/** Choices that are on now and were off before. */
export function newFilters(before: Filters, after: Filters): string[] {
  const names = ({ cities, stars, meals, has }: Filters) => [
    ...cities.map((one) => `city:${one}`), ...stars.map((one) => `stars:${one}`), ...meals.map((one) => `meals:${one}`), ...has.map((one) => `has:${one}`),
  ];
  const old = new Set(names(before));
  return names(after).filter((name) => !old.has(name));
}

/** A search without results, as it is stored. Empty when it could hold a phone number or an e-mail. */
export function searchedText(q: string): string {
  if (q.includes('@') || q.replace(/\D/gu, '').length + (q.match(/[٠-٩۰-۹]/g)?.length ?? 0) > 4) return '';
  const text = normalizeArabic(q).slice(0, 40).trim();
  return text.length >= 2 ? text : '';
}
