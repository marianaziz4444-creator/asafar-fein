'use client';

import { SITE_URL } from '@/lib/site';
import { PUBLISHABLE_KEY, SUPABASE_URL } from '@/lib/supabase-config';

const LIVE_HOST = new URL(SITE_URL).hostname;

/**
 * Adds one to a daily counter in our own database. Nothing about the visitor is sent or
 * kept, and no cookie is set (P-13). Test copies of the site and the admin do not count.
 */
export function count(event: string, subject = '') {
  const { hostname, pathname } = window.location;
  if (pathname.startsWith('/admin') || (hostname !== LIVE_HOST && !process.env.NEXT_PUBLIC_COUNT_HERE)) return;
  void fetch(`${SUPABASE_URL}/rest/v1/rpc/count_event`, {
    method: 'POST',
    headers: { apikey: PUBLISHABLE_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ p_event: event, p_subject: subject }),
    // Lets the request finish when the press opens another site.
    keepalive: true,
    referrerPolicy: 'no-referrer',
  }).catch(() => undefined);
}
