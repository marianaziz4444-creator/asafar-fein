import { describe, expect, it } from 'vitest';
import { sourceNotes } from '@/domain/sources';

describe('sourceNotes', () => {
  it('groups facts by source and date, newest first', () => {
    expect(
      sourceNotes({
        beach: { state: 'yes', source: 'رد من الفندق', checkedOn: '2026-10-01' },
        spa: { state: 'no', source: 'رد من الفندق', checkedOn: '2026-12-01' },
        meals: { state: 'yes', source: 'رد من الفندق', checkedOn: '2026-10-01' },
      }),
    ).toEqual([
      { source: 'رد من الفندق', checkedOn: '2026-12-01', facts: ['spa'] },
      { source: 'رد من الفندق', checkedOn: '2026-10-01', facts: ['beach', 'meals'] },
    ]);
  });

  it('leaves out facts without a dated source', () => {
    expect(sourceNotes({ gym: { state: 'unknown' }, pool: { state: 'unverified', source: 'مكالمة' } })).toEqual([]);
  });
});
