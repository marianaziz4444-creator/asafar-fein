import cities from '@/data/destinations.json';
import records from '@/data/hotels.json';
import type { City, Hotel } from '@/domain/hotel';
import { isPublic } from '@/domain/visibility';

/**
 * The only way pages may read hotels, which scripts/fetch-hotels.mjs brings from the
 * database before every build. Never import the data files anywhere else:
 * every visibility rule is applied here, once.
 */
function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function publicHotels(city?: City): Hotel[] {
  const date = today();
  return (records as unknown as Hotel[]).filter((h) => isPublic(h, date) && (!city || h.city === city));
}

/** Only what search, comparison and cards need, because this part is sent to the browser. */
export function listedHotels() {
  return publicHotels().map(({ slug, name, otherNames, city, area, stars, facts, photos }) => ({
    slug, name, otherNames, city, area, stars, photos: photos?.slice(0, 1),
    facts: Object.fromEntries(Object.entries(facts).map(([key, { state, detail }]) => [key, { state, detail }])) as Hotel['facts'],
  }));
}

export function publicHotel(slug: string): Hotel | undefined {
  return publicHotels().find((h) => h.slug === slug);
}

export interface CityIntro {
  intro: string;
  source: string;
  checkedOn: string;
}

/** Undefined until the owner publishes an introduction with a dated source. */
export function cityIntro(city: City): CityIntro | undefined {
  const found = (cities as Partial<Record<City, CityIntro>>)[city];
  return found?.intro && found.source && found.checkedOn ? found : undefined;
}
