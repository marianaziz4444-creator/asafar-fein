import Image from 'next/image';
import Link from 'next/link';

const LINKS = [
  { href: '/', label: 'الرئيسية', key: 'home' },
  { href: '/hotels/', label: 'الفنادق', key: 'hotels' },
] as const;

export function Header({ current, onPhoto = false }: { current?: 'home' | 'hotels'; onPhoto?: boolean }) {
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
              className="flex min-h-11 items-center rounded-full px-4 font-medium aria-[current=page]:bg-ink aria-[current=page]:text-white md:px-5"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
