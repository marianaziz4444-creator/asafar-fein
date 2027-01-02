import { expect, it } from 'vitest';
import { toForm, toHotel, toPointRows, validate, type HotelForm } from '@/admin/form';
import { supportedPoints } from '@/domain/points';

const today = '2027-01-02';
const base: HotelForm = { ...toForm(), name: 'فندق', slug: 'a', city: 'sharm' };
const beach = { state: 'yes' as const, detail: '', source: 'رد', checkedOn: '2026-12-01' };
const withPoint = (point: Partial<HotelForm['points'][number]>): HotelForm => ({
  ...base, facts: { ...base.facts, beach }, points: [{ kind: 'pro', text: 'شط رملة', basis: 'beach', visitedOn: '', ...point }],
});

it('shows only points that rest on a claim or a visit', () => {
  const points = [
    { kind: 'pro' as const, text: 'a', fact: 'beach' as const },
    { kind: 'pro' as const, text: 'b', fact: 'spa' as const },
    { kind: 'con' as const, text: 'c', visitedOn: '2026-12-01' },
    { kind: 'con' as const, text: 'd' },
  ];
  expect(supportedPoints({ points, facts: { beach: { state: 'no' }, spa: { state: 'unknown' } } }).map((p) => p.text)).toEqual(['a', 'c']);
  expect(supportedPoints({ facts: {} })).toEqual([]);
});

it('asks for a basis before saving', () => {
  expect(validate(withPoint({}), today)).toEqual({});
  expect(validate(withPoint({ basis: 'visit', visitedOn: today }), today)).toEqual({});
  for (const bad of [{ text: ' ' }, { basis: '' as const }, { basis: 'spa' as const }, { basis: 'visit' as const }, { basis: 'visit' as const, visitedOn: '2027-02-01' }]) {
    expect(Object.keys(validate(withPoint(bad), today))).toEqual(['point.0']);
  }
});

it('keeps one basis, and survives a round trip', () => {
  const form = withPoint({ visitedOn: '2026-12-01' });
  expect(toPointRows(form)).toEqual([{ kind: 'pro', text: 'شط رملة', fact_key: 'beach', visited_on: null }]);
  expect(toForm(undefined, [], toPointRows(withPoint({}))).points).toEqual(withPoint({}).points);
  expect(toHotel(form).points).toEqual([{ kind: 'pro', text: 'شط رملة', fact: 'beach', visitedOn: undefined }]);
});
