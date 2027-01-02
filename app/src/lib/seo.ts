import type { Metadata } from 'next';
import type { Hotel } from '@/domain/hotel';
import { SITE_URL } from './site';
import { CITY_NAMES, FACT_LABELS } from './text';

const SITE_NAME = 'أسافر فين؟';

interface Page {
  title: string;
  description: string;
  /** Address without the part after "?", so that filters do not count as separate pages. */
  path: string;
  image?: string;
  /** For pages that depend on the visitor, such as favourites. */
  personal?: boolean;
  /** True when the title already has the site's name. */
  whole?: boolean;
}

/** Title, description, one fixed address, and what a shared link shows. */
export function pageMetadata({ title, description, path, image = '/images/share.jpg', personal, whole }: Page): Metadata {
  return {
    title: whole ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, locale: 'ar_EG', type: 'website', images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' },
    ...(personal && { robots: { index: false, follow: true } }),
  };
}

/** A search result shows about this much; the cut is at a word. */
export function shorten(text: string, most = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= most) return clean;
  return `${clean.slice(0, most).replace(/[\s،,.]+\S*$/, '')}…`;
}

const absolute = (path: string) => new URL(path, SITE_URL).href;

export function breadcrumbs(steps: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: steps.map(({ name, path }, i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(path) })),
  };
}

export const WEBSITE = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, alternateName: 'Asafar Fein', url: absolute('/'), inLanguage: 'ar-EG' };

/** Only what the page itself shows and has a source for. Never a price, an offer or a visitor rating. */
export function hotelData(hotel: Hotel) {
  const has = Object.entries(hotel.facts).filter(([key, fact]) => key !== 'meals' && fact.state === 'yes');
  return {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name: hotel.name,
    ...(hotel.otherNames?.length && { alternateName: hotel.otherNames }),
    description: hotel.summary,
    url: absolute(`/hotels/${hotel.slug}/`),
    ...(hotel.officialUrl && { sameAs: hotel.officialUrl }),
    address: { '@type': 'PostalAddress', streetAddress: hotel.address, addressLocality: CITY_NAMES[hotel.city], addressCountry: 'EG' },
    ...(hotel.latitude != null && hotel.longitude != null && { geo: { '@type': 'GeoCoordinates', latitude: hotel.latitude, longitude: hotel.longitude } }),
    ...(hotel.stars && { starRating: { '@type': 'Rating', ratingValue: hotel.stars.count } }),
    ...(hotel.photos?.length && { image: hotel.photos.map(({ src }) => absolute(src)) }),
    ...(has.length > 0 && {
      amenityFeature: has.map(([key]) => ({ '@type': 'LocationFeatureSpecification', name: FACT_LABELS[key as keyof typeof FACT_LABELS], value: true })),
    }),
  };
}
