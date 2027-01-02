import type { City } from '@/domain/hotel';
import { CITY_NAMES } from './text';

/** The areas are the pilot's limits (D-08), not a claim about the city. */
export const CITIES: { city: City; name: string; image: string; areas: string[] }[] = [
  { city: 'hurghada', name: CITY_NAMES.hurghada, image: '/images/city-hurghada.webp', areas: ['سهل حشيش', 'مكادي باي', 'وسط الغردقة'] },
  { city: 'sharm', name: CITY_NAMES.sharm, image: '/images/city-sharm.webp', areas: ['نبق', 'خليج نعمة', 'شرم المية'] },
];

export const cityPath = (city: City) => `/destinations/${city}/`;
