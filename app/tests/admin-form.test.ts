import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCoordinates, suggestSlug, toFactRows, toForm, toHotel, toRow, validate, type HotelRow } from '@/admin/form';
import { normalizeArabic } from '@/domain/arabic';
import { FACT_KEYS } from '@/domain/hotel';

const TODAY = '2027-01-01';
const minimal = { ...toForm(), name: 'فندق', city: 'sharm' as const, slug: 'my-hotel' };
const claim = { state: 'yes' as const, detail: 'All inclusive', source: 'رد من الفندق', checkedOn: '2026-12-01' };

describe('hotel form', () => {
  it('saves a draft with only a name, a city and an address', () => {
    expect(validate(minimal, TODAY)).toEqual({});
    expect(Object.keys(validate(toForm(), TODAY)).sort()).toEqual(['city', 'name', 'slug']);
  });

  it('asks for a source and a date with every yes or no', () => {
    const facts = { ...minimal.facts, meals: { ...claim, source: ' ' }, wifi: { ...claim, checkedOn: '2027-01-02' }, spa: { ...claim, state: 'unknown' as const, source: '' } };
    expect(Object.keys(validate({ ...minimal, facts }, TODAY))).toEqual(['fact.meals', 'fact.wifi']);
  });

  it('asks where the stars came from, and refuses unsafe links', () => {
    expect(Object.keys(validate({ ...minimal, stars: '5', officialUrl: 'javascript:alert(1)' }, TODAY)).sort()).toEqual(['officialUrl', 'starsSource']);
  });

  it('drops a leftover source when the answer is no longer a claim', () => {
    const facts = { ...minimal.facts, meals: { ...claim, state: 'unverified' as const } };
    expect(toFactRows({ ...minimal, facts })).toEqual([{ key: 'meals', state: 'unverified', detail: null, source: null, checked_on: null }]);
  });

  it('survives a round trip through the database shape', () => {
    const form = { ...minimal, otherNames: 'My Hotel\nOld Name', coordinates: '27.9, 34.3', stars: '4', starsSource: 'الدليل', facts: { ...minimal.facts, meals: claim } };
    const row = { ...toRow(form), id: '1', verification: 'pending', publication: 'draft', updated_at: '' } as HotelRow;
    expect(toForm(row, toFactRows(form))).toEqual(form);
  });

  it('never sends a status', () => {
    expect(Object.keys(toRow(minimal))).not.toEqual(expect.arrayContaining(['verification']));
    expect(Object.keys(toRow(minimal))).not.toEqual(expect.arrayContaining(['publication']));
  });

  it('previews a half-filled form', () => {
    expect(toHotel({ ...minimal, officialUrl: 'https:', facts: { ...minimal.facts, meals: claim } })).toMatchObject({
      name: 'فندق', officialUrl: undefined, facts: { meals: { state: 'yes', detail: 'All inclusive' } },
    });
  });
});

describe('helpers', () => {
  it('reads coordinates copied from a map, inside Egypt only', () => {
    expect(parseCoordinates('27.257896, 33.811607')).toEqual({ latitude: 27.2579, longitude: 33.81161 });
    expect(parseCoordinates('(27.9، 34.3)')).toEqual({ latitude: 27.9, longitude: 34.3 });
    for (const bad of ['33.81, 27.25', '51.5, -0.12', '27.25', 'x, y']) expect(parseCoordinates(bad)).toBeUndefined();
  });

  it('suggests an address from the English name', () => {
    expect(suggestSlug("فندق\nMakadi Café & Spa – L'Hôtel")).toBe('makadi-cafe-and-spa-lhotel');
    expect(suggestSlug('فندق')).toBe('');
  });

  it('treats common Arabic spellings as the same name', () => {
    expect(normalizeArabic('فندق  الأحلامِ الجديدة')).toBe(normalizeArabic('فندق الاحلام الجديده'));
  });
});

it('the site and the database know the same facts', () => {
  const dir = '../supabase/migrations/';
  const sql = readdirSync(dir).map((f) => readFileSync(dir + f, 'utf8')).join('\n');
  const keys = [...sql.matchAll(/insert into public\.fact_types[^;]+;/g)].flatMap(([block]) => [...block.matchAll(/\('(\w+)', \d+\)/g)].map((m) => m[1]));
  expect(keys.sort()).toEqual([...FACT_KEYS].sort());
});
