'use client';

import { useSyncExternalStore } from 'react';
import { HotelEditor } from './HotelEditor';
import { HotelList } from './HotelList';
import type { Role } from './session';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** The page is one static file, so the part after # says which screen is open. */
export function AdminPages({ role }: { role: Role }) {
  const route = useSyncExternalStore(subscribe, () => window.location.hash, () => '');
  const id = /^#\/hotel\/([0-9a-f-]{36})$/.exec(route)?.[1];
  if (route === '#/new') return <HotelEditor key="new" role={role} />;
  if (id) return <HotelEditor key={id} id={id} role={role} />;
  return <HotelList role={role} />;
}
