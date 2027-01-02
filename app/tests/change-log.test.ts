import { expect, it } from 'vitest';
import { toEntries, type LogRow } from '@/admin/change-log';

const row = (id: number, at: string, rest: Partial<LogRow>): LogRow => ({
  id, at, table_name: 'hotels', action: 'update', reason: null, before: null, after: null, ...rest,
});

it('groups one save into one entry, newest first, with the reason', () => {
  const rows = [
    row(4, '2027-01-03', { before: { publication: 'published' }, after: { publication: 'suspended' }, reason: 'الفندق قفل' }),
    row(3, '2027-01-02', { before: { publication: 'draft' }, after: { publication: 'published' }, reason: 'confirmed: copy_reviewed, preview_checked' }),
    row(2, '2027-01-01', { table_name: 'hotel_facts', action: 'insert', after: { key: 'meals', state: 'yes', detail: 'All inclusive' } }),
    row(1, '2027-01-01', { before: { latitude: 1, longitude: 2, notes: '' }, after: { latitude: 3, longitude: 4, notes: '' } }),
  ];
  expect(toEntries([row(5, '2027-01-04', { table_name: 'hotel_activities', action: 'delete', before: {} })])[0]?.lines).toEqual(['مكان قريب اتشال']);
  expect(toEntries(rows)).toEqual([
    { at: '2027-01-03', lines: ['الحالة بقت: موقوف'], reason: 'الفندق قفل' },
    { at: '2027-01-02', lines: ['الحالة بقت: منشور'], reason: undefined },
    { at: '2027-01-01', lines: ['اتعدّل: المكان على الخريطة', 'الأكل: فيه، All inclusive'], reason: undefined },
  ]);
});
