import { expect, it } from 'vitest';
import { checkReport } from '@/domain/reports';
import { REPORTS_OPEN } from '@/lib/site';

it('asks only for a kind and a few words', () => {
  expect(checkReport({ kind: 'wrong_info', note: 'الـ Wi-Fi بفلوس', email: '' })).toEqual({});
  expect(Object.keys(checkReport({ kind: '', note: ' لا ', email: 'me@' }))).toEqual(['kind', 'note', 'email']);
});

it('stays closed until the advice in Q-04 is in', () => {
  expect(REPORTS_OPEN).toBe(false);
});
