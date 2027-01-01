import { describe, expect, it } from 'vitest';
import { countHotels, formatDate } from '@/lib/text';

describe('Arabic text helpers', () => {
  it('counts hotels the way people say it', () => {
    expect([0, 1, 2, 3, 10, 11, 20, 103].map(countHotels)).toEqual([
      'مفيش فنادق لسه', 'فندق واحد', 'فندقين', '3 فنادق', '10 فنادق', '11 فندق', '20 فندق', '103 فنادق',
    ]);
  });

  it('writes dates in Arabic with Latin digits', () => {
    expect(formatDate('2026-12-12')).toBe('12 ديسمبر 2026');
  });
});
