import activities from '@/data/activities.json';
import cities from '@/data/destinations.json';
import records from '@/data/hotels.json';
import clips from '@/data/videos.json';
import type { City, Hotel } from '@/domain/hotel';
import { parseVideoUrl, type PublicVideo } from '@/domain/video';
import { RADIUS_KM, type Activity } from '@/domain/places';
import { isPublic, oldestAccepted } from '@/domain/visibility';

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

interface Clip extends Pick<PublicVideo, 'title' | 'summary' | 'city' | 'credit' | 'filmedOn' | 'poster'> {
  url: string;
  hotel?: string;
}

/** Newest first. A video of a hotel that is not public is left out with it. */
export function publicVideos(): PublicVideo[] {
  return (clips as Clip[]).flatMap(({ url, hotel: slug, ...rest }) => {
    const link = parseVideoUrl(url);
    const hotel = slug ? publicHotel(slug) : undefined;
    if (!link || (slug && !hotel)) return [];
    return [{ ...rest, link, hotel: hotel && { slug: hotel.slug, name: hotel.name, photo: hotel.photos?.[0]?.small } }];
  });
}

/** What can be done near a public hotel, nearest first. */
export function placesNear(slug: string): { place: Activity; km: number }[] {
  const date = today();
  if (!publicHotel(slug)) return [];
  return (activities as unknown as (Activity & { hotels: Record<string, number> })[])
    .flatMap(({ hotels, ...place }) => {
      const km = hotels[slug];
      const fresh = place.checkedOn <= date && place.checkedOn >= oldestAccepted(date);
      return km === undefined || km > RADIUS_KM || !fresh ? [] : [{ place, km }];
    })
    .sort((a, b) => a.km - b.km);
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
