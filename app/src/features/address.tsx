'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useSyncExternalStore } from 'react';

const CHANGED = 'address-changed';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/** The part of the address after "?". Empty in the ready-made page. */
export function useAddress(): string {
  return useSyncExternalStore(subscribe, () => window.location.search, () => '');
}

/** "push" adds a step the back button undoes; "replace" does not, for typing. */
export function setAddress(search: string, how: 'push' | 'replace') {
  const url = `${window.location.pathname}${search}`;
  if (how === 'push') window.history.pushState(null, '', url);
  else window.history.replaceState(null, '', url);
  window.dispatchEvent(new Event(CHANGED));
}

function Watcher() {
  const params = useSearchParams();
  useEffect(() => {
    window.dispatchEvent(new Event(CHANGED));
  }, [params]);
  return null;
}

/**
 * Notices links that stay on the same page. Next's own hook is kept out of the page
 * itself: it would leave the list out of the ready-made page, and answer late while typing.
 */
export function WatchLinks() {
  return <Suspense><Watcher /></Suspense>;
}
