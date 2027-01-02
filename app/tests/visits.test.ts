import { expect, it } from 'vitest';
import { lines, sum } from '@/admin/numbers';
import type { Hotel } from '@/domain/hotel';
import { NO_FILTERS } from '@/domain/search';
import { newFilters, pageEvents, searchedText, sourceOf } from '@/domain/visits';
import { hotelData, shorten } from '@/lib/seo';

it('keeps only the kind of site a visit came from', () => {
  const from = (referrer: string) => sourceOf(referrer, 'here.example');
  expect(from('')).toBe('direct');
  expect(from('https://l.facebook.com/l.php?u=secret')).toBe('facebook');
  expect(from('https://www.google.com.eg/')).toBe('google');
  expect(from('https://notfacebook.com/')).toBe('other');
  expect(from('https://google.evil.example/')).toBe('other');
  expect(from('https://here.example/hotels/')).toBeUndefined();
});

it('names pages the way the database does', () => {
  expect(pageEvents('/')).toEqual([['page', 'home']]);
  expect(pageEvents('/hotels/')).toEqual([['page', 'hotels']]);
  expect(pageEvents('/hotels/demo/')).toEqual([['page', 'hotel'], ['hotel', 'demo']]);
  expect(pageEvents('/destinations/sharm/')).toEqual([['page', 'sharm']]);
  expect(pageEvents('/admin/')).toEqual([]);
});

it('counts a filter only when it is switched on', () => {
  const beach = { ...NO_FILTERS, has: ['beach' as const] };
  expect(newFilters(NO_FILTERS, { ...beach, stars: [5], meals: ['all'] })).toEqual(['stars:5', 'meals:all', 'has:beach']);
  expect(newFilters(beach, NO_FILTERS)).toEqual([]);
});

it('never stores a search that could be a phone number or an e-mail', () => {
  expect(searchedText(' فندق الأهرام ')).toBe('فندق الاهرام');
  expect(searchedText('fort 2000')).toBe('fort 2000');
  for (const q of ['010 1234 5678', '٠١٠١٢٣٤', 'me@mail.com', 'ا', '!!']) expect(searchedText(q)).toBe('');
  expect(searchedText('ا'.repeat(80))).toHaveLength(40);
});

it('totals and names what happened', () => {
  const totals = [{ event: 'hotel', subject: 'a', total: 2 }, { event: 'hotel', subject: 'gone', total: 5 }, { event: 'filter', subject: 'has:aquaPark', total: 1 }];
  expect(sum(totals, 'hotel')).toBe(7);
  expect(lines(totals, 'hotel', { a: 'فندق' })).toEqual([{ label: 'gone', total: 5 }, { label: 'فندق', total: 2 }]);
  expect(lines(totals, 'filter')[0]?.label).toBe('Aqua park');
});

it('tells search engines only sourced facts', () => {
  const data = JSON.stringify(hotelData({
    slug: 'a', name: 'فندق', city: 'sharm', address: 'نبق', summary: 'وصف', stars: { count: 4, source: 'x' },
    facts: { beach: { state: 'yes' }, spa: { state: 'no' }, gym: { state: 'unknown' } },
  } as unknown as Hotel));
  expect(data).toContain('الشط');
  expect(data).not.toMatch(/Spa|جيم|aggregateRating|review|price|offers/);
  expect(shorten('كلمة '.repeat(60)).length).toBeLessThanOrEqual(156);
  expect(shorten('قصير')).toBe('قصير');
});
