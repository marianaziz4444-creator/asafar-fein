import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { toActivityForm, toActivityRow, validateActivity } from '@/admin/activity-form';
import { BOUNDS, distanceKm, formatDistance, isInCity, RADIUS_KM } from '@/domain/places';

const folder = '../supabase/migrations/';
const sql = readdirSync(folder).filter((f) => f.endsWith('_activities.sql')).map((f) => readFileSync(folder + f, 'utf8')).join();

it('uses the same limits as the database', () => {
  expect(sql).toContain(`as $$ select ${RADIUS_KM} $$`);
  for (const [city, { latitude: [s, n], longitude: [w, e] }] of Object.entries(BOUNDS)) {
    expect(sql).toContain(`when '${city}' then latitude between ${s} and ${n} and longitude between ${w} and ${e}`);
  }
});

it('measures like the database, and tells the cities apart', () => {
  expect(distanceKm({ latitude: 27.9, longitude: 34.3 }, { latitude: 28, longitude: 34.3 })).toBeCloseTo(11.12, 2);
  expect(isInCity({ latitude: 29.96, longitude: 31.43 }, 'sharm')).toBe(false);
  expect(isInCity({ latitude: 28.05, longitude: 34.43 }, 'sharm')).toBe(true);
  expect(isInCity({ latitude: 28.05, longitude: 34.43 }, 'hurghada')).toBe(false);
});

it('writes distances the way people say them', () => {
  expect([0.02, 0.63, 0.98, 1, 3.16, 24.96].map(formatDistance)).toEqual(['أقل من 50 متر', '650 متر', '1 كم', '1 كم', '3.2 كم', '25 كم']);
});

it('lets a draft be short and a published place be complete', () => {
  const draft = { ...toActivityForm(), name: 'متحف', category: 'museum', city: 'sharm' };
  expect(validateActivity(draft, '2027-01-02', false)).toEqual({});
  expect(Object.keys(validateActivity(draft, '2027-01-02', true)).sort()).toEqual(['checkedOn', 'coordinates', 'description', 'method', 'source']);
  expect(validateActivity({ ...draft, coordinates: '29.96, 31.43' }, '2027-01-02', false).coordinates).toContain('شرم الشيخ');
  expect(validateActivity({ ...draft, kind: 'operator', checkedOn: '2025-12-01' }, '2027-01-02', true)).toMatchObject({ operator: expect.any(String), checkedOn: expect.stringContaining('12') });
  const row = toActivityRow({ ...draft, coordinates: '28.05, 34.43', route: ' ' });
  expect(row).toMatchObject({ latitude: 28.05, longitude: 34.43, route: null, operator_name: null });
  expect(toActivityForm(row).coordinates).toBe('28.05, 34.43');
});
