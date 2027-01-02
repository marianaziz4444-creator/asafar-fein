import Image from 'next/image';
import Link from 'next/link';
import { CITIES, cityPath } from '@/lib/cities';

const GROUPS = [
  { title: 'الفنادق', links: [{ href: '/hotels/', label: 'كل الفنادق' }, ...CITIES.map(({ city, name }) => ({ href: cityPath(city), label: name }))] },
  { title: 'الموقع', links: [{ href: '/favourites/', label: 'المفضلة' }, { href: '/compare/', label: 'المقارنة' }, { href: '/how-we-verify/', label: 'بنتأكد إزاي؟' }, { href: '/about/', label: 'عن الموقع' }] },
  { title: 'تابعونا', links: [{ href: 'https://www.facebook.com/asafr.fyn', label: 'فيسبوك' }, { href: 'https://www.youtube.com/@asafer_fen', label: 'يوتيوب' }] },
];

export function Footer() {
  return (
    <footer className="mt-16 bg-soft">
      <div className="wrap flex flex-wrap items-start justify-between gap-x-12 gap-y-7 py-9">
        <div className="flex max-w-md items-center gap-5">
          <Image src="/images/logo.webp" alt="" width={1236} height={1126} className="h-24 w-auto shrink-0" />
          <p>بنساعدكم تقارنوا وتختاروا. الحجز بيتم على موقع الفندق نفسه.</p>
        </div>
        <nav aria-label="روابط الموقع" className="grid grow grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3 md:max-w-xl">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <p className="font-semibold">{group.title}</p>
              <ul>
                {group.links.map(({ href, label }) => (
                  <li key={href}><Link href={href} className="inline-flex min-h-11 items-center underline">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
