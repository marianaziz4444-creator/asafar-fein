import { FACT_KEYS, type FactKey, type Hotel } from './hotel';

export interface SourceNote {
  source: string;
  checkedOn: string;
  facts: FactKey[];
}

/** Which facts came from which source and when, newest first, so any fact can be traced. */
export function sourceNotes(facts: Hotel['facts']): SourceNote[] {
  const notes = new Map<string, SourceNote>();
  for (const key of FACT_KEYS) {
    const fact = facts[key];
    if (!fact?.source || !fact.checkedOn) continue;
    const id = JSON.stringify([fact.source, fact.checkedOn]);
    const note = notes.get(id) ?? { source: fact.source, checkedOn: fact.checkedOn, facts: [] };
    note.facts.push(key);
    notes.set(id, note);
  }
  return [...notes.values()].sort((a, b) => b.checkedOn.localeCompare(a.checkedOn));
}
