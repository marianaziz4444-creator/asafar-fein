'use client';

import { useSyncExternalStore } from 'react';

/** Kept in the visitor's browser only. The name lets a list be shown on any page. */
export interface Saved {
  slug: string;
  name: string;
}

const EMPTY: Saved[] = [];
const cache = new Map<string, { text: string; list: Saved[] }>();
const listeners = new Set<() => void>();
/** Used when the browser refuses storage, so the buttons still work on this page. */
const memory = new Map<string, string>();

function read(key: string): Saved[] {
  let text = memory.get(key);
  try {
    text = window.localStorage.getItem(key) ?? text;
  } catch {}
  if (!text) return EMPTY;
  const known = cache.get(key);
  if (known?.text === text) return known.list;
  let list = EMPTY;
  try {
    const parsed: unknown = JSON.parse(text);
    if (Array.isArray(parsed)) list = parsed.filter((one): one is Saved => typeof one?.slug === 'string' && typeof one?.name === 'string');
  } catch {}
  cache.set(key, { text, list });
  return list;
}

function write(key: string, list: Saved[]) {
  const text = JSON.stringify(list);
  memory.set(key, text);
  try {
    window.localStorage.setItem(key, text);
  } catch {}
  listeners.forEach((notify) => notify());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

function useList(key: string) {
  const list = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  return {
    list,
    has: (slug: string) => list.some((one) => one.slug === slug),
    add: ({ slug, name }: Saved) => write(key, [...read(key).filter((one) => one.slug !== slug), { slug, name }]),
    remove: (slug: string) => write(key, read(key).filter((one) => one.slug !== slug)),
    set: (next: Saved[]) => write(key, next.map(({ slug, name }) => ({ slug, name }))),
  };
}

export const useFavourites = () => useList('favourites');
export const useCompared = () => useList('compare');
