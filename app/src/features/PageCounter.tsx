'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { pageEvents, sourceOf } from '@/domain/visits';
import { count } from './count';

/** Counts each page opened, and once where the visit came from. */
export function PageCounter() {
  const pathname = usePathname();

  useEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const source = visit?.type === 'navigate' && sourceOf(document.referrer, window.location.hostname);
    if (source) count('source', source);
  }, []);

  useEffect(() => {
    for (const [event, subject] of pageEvents(pathname)) count(event, subject);
  }, [pathname]);

  return null;
}
