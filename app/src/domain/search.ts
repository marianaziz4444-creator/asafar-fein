import { normalizeArabic } from './arabic';
import { FACT_KEYS, type City, type FactKey, type Hotel } from './hotel';

export const MEALS = { all: 'All inclusive', full: 'Full board', half: 'Half board', breakfast: 'فطار بس' } as const;
export type Meal = keyof typeof MEALS;

/** Everything a visitor can answer with "must have". Meals has its own group. */
export const FACILITIES = FACT_KEYS.filter((key) => key !== 'meals');

/** How the choices are grouped on the page. */
export const FACILITY_GROUPS: { title: string; keys: FactKey[] }[] = [
  { title: 'البحر والمية', keys: ['beach', 'aquaPark', 'pool', 'heatedPool', 'snorkeling', 'diving'] },
  { title: 'للعيلة', keys: ['kidsClub', 'kidsPool', 'familyRooms'] },
  { title: 'خدمات', keys: ['wifi', 'gym', 'spa', 'parking', 'airportTransfer', 'wheelchair'] },
];

export interface Filters {
  q: string;
  cities: City[];
  stars: number[];
  meals: Meal[];
  has: FactKey[];
  sort: 'match' | 'name';
}

export const NO_FILTERS: Filters = { q: '', cities: [], stars: [], meals: [], has: [], sort: 'match' };

const CITY_WORDS: Record<City, string> = { hurghada: 'الغردقة hurghada', sharm: 'شرم الشيخ sharm el sheikh' };

const pick = <T>(text: string | null, allowed: readonly T[]): T[] => {
  const wanted = new Set(text?.split(','));
  return allowed.filter((one) => wanted.has(String(one)));
};

/** Reads the page address. Anything unknown in it is ignored. */
export function readFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  return {
    q: (params.get('q') ?? '').slice(0, 80),
    cities: pick(params.get('city'), ['hurghada', 'sharm'] as const),
    stars: pick(params.get('stars'), [5, 4, 3, 2, 1]),
    meals: pick(params.get('meals'), Object.keys(MEALS) as Meal[]),
    has: pick(params.get('has'), FACILITIES),
    sort: params.get('sort') === 'name' ? 'name' : 'match',
  };
}

export function writeFilters({ q, cities, stars, meals, has, sort }: Filters): string {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q);
  const lists = { city: cities, stars, meals, has };
  for (const [key, list] of Object.entries(lists)) if (list.length > 0) params.set(key, list.join(','));
  if (sort === 'name' && q.trim()) params.set('sort', sort);
  const text = params.toString().replaceAll('%2C', ',');
  return text && `?${text}`;
}

type Answer = 'yes' | 'no' | 'unknown';
type Searched = Pick<Hotel, 'name' | 'otherNames' | 'slug' | 'area' | 'city' | 'stars' | 'facts'>;

function facility(hotel: Searched, key: FactKey): Answer {
  const state = hotel.facts[key]?.state;
  return state === 'yes' ? 'yes' : state === 'no' || state === 'na' ? 'no' : 'unknown';
}

function mealPlan(hotel: Searched, wanted: Meal[]): Answer {
  const fact = hotel.facts.meals;
  if (fact?.state !== 'yes') return facility(hotel, 'meals');
  const detail = normalizeArabic(fact.detail ?? '');
  const offered = (Object.keys(MEALS) as Meal[]).filter((meal) => detail.includes(normalizeArabic(MEALS[meal])));
  // "There is food" without a plan we recognise does not say which plan it is.
  return offered.length === 0 ? 'unknown' : offered.some((meal) => wanted.includes(meal)) ? 'yes' : 'no';
}

const names = (hotel: Searched) => normalizeArabic([hotel.name, ...(hotel.otherNames ?? []), hotel.slug].join(' '));

/** Words as people type them; "ال" at the start of a word is optional. */
function words(q: string): string[] {
  return normalizeArabic(q).split(' ').filter(Boolean).map((word) => (word.length > 4 ? word.replace(/^ال/, '') : word));
}

/** Higher is closer: words found in the name count more than words found in the place. Zero is no match. */
function closeness(hotel: Searched, wanted: string[]): number {
  const name = names(hotel);
  const place = normalizeArabic(`${hotel.area} ${CITY_WORDS[hotel.city]}`);
  let score = 1;
  for (const word of wanted) {
    if (` ${name}`.includes(` ${word}`)) score += 3;
    else if (name.includes(word)) score += 2;
    else if (place.includes(word)) score += 1;
    else return 0;
  }
  return score;
}

export interface Results<T> {
  hotels: T[];
  /** Hotels that may fit, but something asked for is not known about them. */
  unknown: T[];
}

export function searchHotels<T extends Searched>(hotels: T[], filters: Filters): Results<T> {
  const { cities, stars, meals, has, sort } = filters;
  const wanted = words(filters.q);
  const found: { hotel: T; score: number }[] = [];
  const unknown: T[] = [];
  for (const hotel of hotels) {
    const score = closeness(hotel, wanted);
    if (score === 0 || (cities.length > 0 && !cities.includes(hotel.city))) continue;
    const answers = has.map((key) => facility(hotel, key));
    if (stars.length > 0) answers.push(!hotel.stars ? 'unknown' : stars.includes(hotel.stars.count) ? 'yes' : 'no');
    if (meals.length > 0) answers.push(mealPlan(hotel, meals));
    if (answers.includes('no')) continue;
    if (answers.includes('unknown')) unknown.push(hotel);
    else found.push({ hotel, score });
  }
  const byName = (a: T, b: T) => a.name.localeCompare(b.name, 'ar');
  found.sort((a, b) => (sort === 'match' && b.score - a.score) || byName(a.hotel, b.hotel));
  return { hotels: found.map(({ hotel }) => hotel), unknown: unknown.sort(byName) };
}

/** One choice that can be taken away on its own. */
export type Choice =
  | { group: 'q'; value: string }
  | { group: 'cities'; value: City }
  | { group: 'stars'; value: number }
  | { group: 'meals'; value: Meal }
  | { group: 'has'; value: FactKey };

export function choices(f: Filters): Choice[] {
  return [
    ...(f.q.trim() ? [{ group: 'q' as const, value: f.q.trim() }] : []),
    ...f.cities.map((value) => ({ group: 'cities' as const, value })),
    ...f.stars.map((value) => ({ group: 'stars' as const, value })),
    ...f.meals.map((value) => ({ group: 'meals' as const, value })),
    ...f.has.map((value) => ({ group: 'has' as const, value })),
  ];
}

export function without(f: Filters, { group, value }: Choice): Filters {
  return group === 'q' ? { ...f, q: '' } : { ...f, [group]: (f[group] as unknown[]).filter((one) => one !== value) };
}
