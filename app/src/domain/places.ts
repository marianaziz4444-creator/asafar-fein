import type { City, Photo } from './hotel';

/** How far "near" goes, in a straight line (PRD 18.3). Keep in step with private.nearby_km() in the database. */
export const RADIUS_KM = 25;

/** Each city with what is around it. Keep in step with in_its_city in supabase/migrations; a test compares them. */
export const BOUNDS: Record<City, { latitude: [number, number]; longitude: [number, number] }> = {
  hurghada: { latitude: [26.6, 27.65], longitude: [33.3, 34.15] },
  sharm: { latitude: [27.7, 28.3], longitude: [33.9, 34.5] },
};

interface Point {
  latitude: number;
  longitude: number;
}

export function isInCity({ latitude, longitude }: Point, city: City): boolean {
  const box = BOUNDS[city];
  return latitude >= box.latitude[0] && latitude <= box.latitude[1] && longitude >= box.longitude[0] && longitude <= box.longitude[1];
}

/** Straight line over a round earth, as the database works it out. */
export function distanceKm(a: Point, b: Point): number {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const h = Math.sin(rad(b.latitude - a.latitude) / 2) ** 2
    + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const CATEGORIES = {
  beach: 'شط',
  diving: 'Diving و Snorkeling',
  water: 'ألعاب مياه',
  desert: 'سفاري',
  sights: 'مكان يتزار',
  museum: 'متاحف وآثار',
  family: 'للعيلة',
  nature: 'طبيعة',
} as const;

export type Category = keyof typeof CATEGORIES;

export interface Activity {
  name: string;
  /** A public place, or a business that runs something. */
  kind: 'place' | 'operator';
  category: Category;
  description: string;
  area?: string;
  /** For a trip: where it goes after the meeting point. */
  route?: string;
  operator?: string;
  officialUrl?: string;
  source: string;
  /** ISO date, YYYY-MM-DD. */
  checkedOn: string;
  photo?: Photo;
}

/** "650 متر", "3.2 كم". Short distances are rounded to 50 metres, because a hotel is not a dot. */
export function formatDistance(km: number): string {
  if (km < 0.975) return km < 0.05 ? 'أقل من 50 متر' : `${Math.round(km * 20) * 50} متر`;
  return `${Number(km.toFixed(1))} كم`;
}
