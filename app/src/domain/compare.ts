import type { Fact } from './hotel';

export const MAX_COMPARED = 3;

/** True only when two hotels have different known answers. "We do not know" is not a difference. */
export function factsDiffer(facts: (Fact | undefined)[]): boolean {
  const known = facts.flatMap((fact) => (fact && ['yes', 'no', 'na'].includes(fact.state) ? [fact] : []));
  return new Set(known.map(({ state, detail }) => `${state} ${state === 'yes' ? (detail ?? '') : ''}`)).size > 1;
}

export function valuesDiffer(values: (string | number | undefined)[]): boolean {
  return new Set(values.filter((value) => value !== undefined && value !== '')).size > 1;
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Hotels named in the page address. Null when the address names none. */
export function readCompared(search: string): string[] | null {
  const text = new URLSearchParams(search).get('hotels');
  return text === null ? null : [...new Set(text.split(',').filter((slug) => SLUG.test(slug)))].slice(0, MAX_COMPARED);
}

export const comparePath = (slugs: string[]) => (slugs.length > 0 ? `/compare/?hotels=${slugs.join(',')}` : '/compare/');
