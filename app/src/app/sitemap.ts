import type { MetadataRoute } from 'next';
import { publicHotels } from '@/lib/catalogue';
import { CITIES, cityPath } from '@/lib/cities';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/', '/hotels/', '/destinations/', ...CITIES.map(({ city }) => cityPath(city)), '/videos/', '/how-we-verify/', '/about/',
    ...publicHotels().map(({ slug }) => `/hotels/${slug}/`),
  ];
  return paths.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
