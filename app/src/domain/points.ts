import type { Hotel, Point } from './hotel';

/** Leaves out a point whose fact is no longer a "yes" or "no". The database applies the same rule. */
export function supportedPoints({ points = [], facts }: Pick<Hotel, 'points' | 'facts'>): Point[] {
  return points.filter(({ fact, visitedOn }) => {
    const state = fact && facts[fact]?.state;
    return fact ? state === 'yes' || state === 'no' : Boolean(visitedOn);
  });
}
