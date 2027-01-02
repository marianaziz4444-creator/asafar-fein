'use client';

import { useSyncExternalStore } from 'react';
import type { City } from '@/domain/hotel';
import { ActivityEditor } from './ActivityEditor';
import { ActivityList } from './ActivityList';
import { CityEditor } from './CityEditor';
import { HotelEditor } from './HotelEditor';
import { HotelList } from './HotelList';
import { Numbers } from './Numbers';
import { Reports } from './Reports';
import type { Role } from './session';
import { VideoEditor } from './VideoEditor';
import { VideoList } from './VideoList';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** The page is one static file, so the part after # says which screen is open. */
export function AdminPages({ role }: { role: Role }) {
  const route = useSyncExternalStore(subscribe, () => window.location.hash, () => '');
  const id = /^#\/hotel\/([0-9a-f-]{36})$/.exec(route)?.[1];
  const city = /^#\/city\/(hurghada|sharm)$/.exec(route)?.[1] as City | undefined;
  if (city) return <CityEditor key={city} city={city} role={role} />;
  const video = /^#\/video\/([0-9a-f-]{36})$/.exec(route)?.[1];
  if (route === '#/numbers') return <Numbers />;
  if (route === '#/reports' && role === 'owner') return <Reports />;
  if (route === '#/videos') return <VideoList />;
  if (route === '#/video/new') return <VideoEditor key="new-video" role={role} />;
  if (video) return <VideoEditor key={video} id={video} role={role} />;
  const activity = /^#\/activity\/([0-9a-f-]{36})$/.exec(route)?.[1];
  if (route === '#/activities') return <ActivityList />;
  if (route === '#/activity/new') return <ActivityEditor key="new-activity" role={role} />;
  if (activity) return <ActivityEditor key={activity} id={activity} role={role} />;
  if (route === '#/new') return <HotelEditor key="new" role={role} />;
  if (id) return <HotelEditor key={id} id={id} role={role} />;
  return <HotelList role={role} />;
}
