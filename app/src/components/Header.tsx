import Image from 'next/image';
import Link from 'next/link';
import type { City } from '@/domain/hotel';
import { CITIES, cityPath } from '@/lib/cities';

/** Phones show the links that fit beside the logo; the footer lists every page. */
const LINKS = [
  { href: '/', label: 'الرئيسية', key: 'home', wide: true },
  ...CITIES.map(({ city, name }) => ({ href: cityPath(city), label: name, key: city, wide: true })),
  { href: '/hotels/', label: 'الفنادق', key: 'hotels', wide: false },
  { href: '/how-we-verify/', label: 'بنتأكد إزاي؟', key: 'verify', wide: false },
];

export function Header({ current, onPhoto = false }: { current?: 'home' | 'hotels' | 'verify' | City; onPhoto?: boolean }) {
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
            className={onPhoto ? 'h-[120px] w-auto md:h-[140px]' : 'h-24 w-auto'}
          />
        </Link>
        <nav aria-label="القائمة الرئيسية" className="flex gap-1">
          {LINKS.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              aria-current={current === link.key ? 'page' : undefined}
              className={`${link.wide ? 'hidden lg:flex' : 'flex'} min-h-11 items-center rounded-full px-3 font-medium whitespace-nowrap aria-[current=page]:bg-ink aria-[current=page]:text-white md:px-5`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
