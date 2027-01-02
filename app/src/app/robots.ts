import type { MetadataRoute } from 'next';
import { LAUNCHED, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

// Pages stay open to crawlers before launch too: one that is kept out never reads "noindex".
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, ...(LAUNCHED && { sitemap: `${SITE_URL}/sitemap.xml` }) };
}
