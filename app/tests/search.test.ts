import { describe, expect, it } from 'vitest';
import { comparePath, factsDiffer, readCompared, valuesDiffer } from '@/domain/compare';
import type { Fact, Hotel } from '@/domain/hotel';
import { choices, FACILITIES, FACILITY_GROUPS, NO_FILTERS, readFilters, searchHotels, without, writeFilters, type Filters } from '@/domain/search';

const yes = (detail?: string): Fact => ({ state: 'yes', detail });
const hotel = (slug: string, name: string, rest: Partial<Hotel> = {}) => ({
  slug, name, area: 'نبق', city: 'sharm', facts: {}, ...rest,
}) as Hotel;
const hotels = [
  hotel('sea-star', 'نجمة البحر', { stars: { count: 5, source: 'x' }, facts: { aquaPark: yes(), meals: yes('All inclusive') } }),
  hotel('blue-bay', 'الخليج الأزرق', { otherNames: ['بلو باي'], city: 'hurghada', area: 'مكادي باي', stars: { count: 4, source: 'x' }, facts: { aquaPark: { state: 'no' }, meals: yes('Half board') } }),
  hotel('nabq-view', 'منظر نبق', { facts: { aquaPark: { state: 'unverified' }, meals: yes() } }),
];
const find = (change: Partial<Filters>) => {
  const { hotels: found, unknown } = searchHotels(hotels, { ...NO_FILTERS, ...change });
  return [found.map((h) => h.slug).join(' '), unknown.length];
};

describe('search', () => {
  it('forgives common spellings, in Arabic and English', () => {
    for (const q of ['نجمه البحر', 'بحر', 'STAR', 'sea-star', 'نَجمة']) expect(find({ q })).toEqual(['sea-star', 0]);
    for (const q of ['الازرق', 'بلو', 'Blue bay', 'الغردقه', 'hurghada', 'مكادى']) expect(find({ q })).toEqual(['blue-bay', 0]);
    expect(find({ q: 'البحر مكادي' })).toEqual(['', 0]);
  });

  it('puts a name match before a place match, unless sorted by name', () => {
    expect(find({ q: 'نبق' })).toEqual(['nabq-view sea-star', 0]);
    expect(find({ q: 'نبق', sort: 'name' })).toEqual(['nabq-view sea-star', 0]);
    expect(find({})).toEqual(['blue-bay nabq-view sea-star', 0]);
  });

  it('shows only confirmed answers and counts the unknown ones apart', () => {
    expect(find({ has: ['aquaPark'] })).toEqual(['sea-star', 1]);
    expect(find({ has: ['aquaPark', 'spa'] })).toEqual(['', 2]);
    expect(find({ stars: [5, 4] })).toEqual(['blue-bay sea-star', 1]);
    expect(find({ meals: ['half', 'full'] })).toEqual(['blue-bay', 1]);
    expect(find({ has: ['aquaPark'], cities: ['hurghada'] })).toEqual(['', 0]);
  });

  it('keeps the choices in the address, and ignores nonsense', () => {
    const filters: Filters = { q: 'شمس & بحر', cities: ['sharm'], stars: [5, 3], meals: ['all'], has: ['beach', 'spa'], sort: 'name' };
    expect(readFilters(writeFilters(filters))).toEqual(filters);
    expect(writeFilters(NO_FILTERS)).toBe('');
    expect(readFilters('?city=cairo&stars=9,x&has=meals,__proto__&sort=price&q=')).toEqual(NO_FILTERS);
  });

  it('offers every facility once', () => {
    expect(FACILITY_GROUPS.flatMap((group) => group.keys).sort()).toEqual([...FACILITIES].sort());
  });

  it('takes one choice away at a time', () => {
    const filters = { ...NO_FILTERS, q: 'بحر', has: ['beach', 'spa'] as Filters['has'] };
    expect(choices(filters).map((c) => c.value)).toEqual(['بحر', 'beach', 'spa']);
    expect(without(filters, { group: 'has', value: 'beach' })).toEqual({ ...filters, has: ['spa'] });
  });
});

describe('compare', () => {
  it('never calls an unknown answer a difference', () => {
    expect(factsDiffer([yes(), { state: 'no' }])).toBe(true);
    expect(factsDiffer([yes('رملة'), yes('شعاب')])).toBe(true);
    expect(factsDiffer([yes(), { state: 'unknown' }, undefined, { state: 'unverified' }])).toBe(false);
    expect(valuesDiffer([5, undefined, 5])).toBe(false);
  });

  it('reads at most three hotels from a shared link', () => {
    expect(readCompared('')).toBeNull();
    expect(readCompared('?hotels=')).toEqual([]);
    expect(readCompared('?hotels=a,b,a,<script>,c,d')).toEqual(['a', 'b', 'c']);
    expect(comparePath(['a', 'b'])).toBe('/compare/?hotels=a,b');
  });
});
