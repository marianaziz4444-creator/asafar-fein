import { describe, expect, it } from 'vitest';
import type { Hotel } from '@/domain/hotel';
import { isPublic, oldestAccepted, reasonsHidden } from '@/domain/visibility';

const TODAY = '2027-01-01';
const good: Hotel = {
  slug: 'a', name: 'أ', country: 'EG', city: 'hurghada', area: 'x', address: 'x', summary: 'x',
  verification: 'verified', publication: 'published',
  officialRecord: { source: 'directory', on: '2026-12-01' },
  recentConfirmation: { source: 'hotel', on: '2026-06-01' },
  facts: { wifi: { state: 'yes', source: 'hotel', checkedOn: '2026-12-01' }, heatedPool: { state: 'unknown' } },
};

describe('who may appear publicly', () => {
  it('shows a verified, published hotel with both proofs', () => {
    expect(reasonsHidden(good, TODAY)).toEqual([]);
  });

  it.each(['draft', 'in_review', 'needs_update', 'suspended', 'archived'] as const)('hides %s', (publication) => {
    expect(isPublic({ ...good, publication }, TODAY)).toBe(false);
  });

  it.each(['pending', 'rejected'] as const)('hides %s', (verification) => {
    expect(isPublic({ ...good, verification }, TODAY)).toBe(false);
  });

  it('hides hotels outside Egypt', () => {
    expect(isPublic({ ...good, country: 'SA' }, TODAY)).toBe(false);
  });

  it('needs both halves of the evidence', () => {
    expect(isPublic({ ...good, officialRecord: undefined }, TODAY)).toBe(false);
    expect(isPublic({ ...good, recentConfirmation: undefined }, TODAY)).toBe(false);
    expect(isPublic({ ...good, recentConfirmation: { source: '', on: '2026-12-01' } }, TODAY)).toBe(false);
  });

  it('accepts a confirmation exactly 12 months old and no older', () => {
    const on = (d: string) => ({ ...good, recentConfirmation: { source: 'hotel', on: d } });
    expect(isPublic(on('2026-01-01'), TODAY)).toBe(true);
    expect(isPublic(on('2025-12-31'), TODAY)).toBe(false);
  });

  it('rejects future and impossible dates', () => {
    const on = (d: string) => ({ ...good, recentConfirmation: { source: 'hotel', on: d } });
    expect(isPublic(on('2027-01-02'), TODAY)).toBe(false);
    expect(isPublic(on('2026-02-31'), TODAY)).toBe(false);
  });

  it('hides a hotel that claims a fact without a dated source, but allows unknowns', () => {
    expect(reasonsHidden({ ...good, facts: { kidsClub: { state: 'no' } } }, TODAY)).toEqual([
      'fact "kidsClub" has no dated source',
    ]);
    expect(isPublic({ ...good, facts: { kidsClub: { state: 'unverified' } } }, TODAY)).toBe(true);
  });
});

describe('oldestAccepted', () => {
  it('handles leap days', () => {
    expect(oldestAccepted('2028-02-29')).toBe('2027-02-28');
    expect(oldestAccepted('2027-03-31', 1)).toBe('2027-02-28');
  });
});
