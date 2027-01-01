import records from '@/data/hotels.json';
import type { City, Hotel } from '@/domain/hotel';
import { isPublic } from '@/domain/visibility';

/**
 * The only way pages may read hotels, which scripts/fetch-hotels.mjs brings from the
 * database before every build. Never import the data file anywhere else:
 * every visibility rule is applied here, once.
 */
function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function publicHotels(city?: City): Hotel[] {
  const date = today();
  return (records as unknown as Hotel[]).filter((h) => isPublic(h, date) && (!city || h.city === city));
}

export function publicHotel(slug: string): Hotel | undefined {
  return publicHotels().find((h) => h.slug === slug);
}
