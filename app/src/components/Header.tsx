import { Heart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { City } from '@/domain/hotel';
import { publicVideos } from '@/lib/catalogue';
import { CITIES, cityPath } from '@/lib/cities';

/** Phones show the links that fit beside the logo; the footer lists every page. */
const LINKS = [
  { href: '/', label: 'الرئيسية', key: 'home', wide: true },
  ...CITIES.map(({ city, name }) => ({ href: cityPath(city), label: name, key: city, wide: true })),
  { href: '/hotels/', label: 'الفنادق', key: 'hotels', wide: false },
  ...(publicVideos().length > 0 ? [{ href: '/videos/', label: 'فيديوهات', key: 'videos', wide: true }] : []),
  { href: '/how-we-verify/', label: 'بنتأكد إزاي؟', key: 'verify', wide: false },
];

export function Header({ current, onPhoto = false }: { current?: 'home' | 'hotels' | 'verify' | 'favourites' | 'videos' | City; onPhoto?: boolean }) {
  return (
    <header className={onPhoto ? 'on-photo text-white' : ''}>
      <div className="wrap flex items-center justify-between gap-4 py-2.5">
        <Link href="/" className="shrink-0">
          <Image
            src="/images/logo.webp"
            alt="أسافر فين؟"
            width={1236}
            height={1126}
            priority
            className={onPhoto ? 'h-[100px] w-auto md:h-[140px]' : 'h-24 w-auto'}
          />
        </Link>
        <nav aria-label="القائمة الرئيسية" className="flex gap-1">
          {LINKS.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              aria-current={current === link.key ? 'page' : undefined}
              className={`${link.wide ? 'hidden lg:flex' : 'flex'} min-h-11 items-center rounded-full px-2.5 font-medium whitespace-nowrap aria-[current=page]:bg-ink aria-[current=page]:text-white md:px-4`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/favourites/"
            aria-label="المفضلة"
            aria-current={current === 'favourites' ? 'page' : undefined}
            className="grid size-11 shrink-0 place-items-center rounded-full aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            <Heart aria-hidden size={22} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
