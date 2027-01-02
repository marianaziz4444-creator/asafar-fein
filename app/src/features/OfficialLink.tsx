'use client';

import { ExternalLink } from 'lucide-react';
import { button } from '@/components/button';
import { count } from './count';

/** The way out to the hotel's own site, where booking happens. */
export function OfficialLink({ href, slug }: { href: string; slug: string }) {
  return (
    <a href={href} className={button.primary} rel="noopener" onClick={() => count('official', slug)}>
      <ExternalLink aria-hidden size={20} />
      افتحوا موقع الفندق
    </a>
  );
}
