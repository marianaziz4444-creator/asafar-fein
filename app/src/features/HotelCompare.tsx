'use client';

import { Link2, MapPin, Star, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { FactValue } from '@/components/FactValue';
import type { CardHotel } from '@/components/HotelCard';
import { HotelPhoto } from '@/components/HotelPhoto';
import { PhotoPending } from '@/components/PhotoPending';
import { comparePath, factsDiffer, MAX_COMPARED, readCompared, valuesDiffer } from '@/domain/compare';
import { FACT_KEYS, type Hotel } from '@/domain/hotel';
import { CITY_NAMES, countStars, FACT_LABELS, Term } from '@/lib/text';
import { setAddress, useAddress, WatchLinks } from './address';
import { count } from './count';
import { useCompared } from './lists';

export type ComparedHotel = CardHotel & Pick<Hotel, 'city'>;

interface Row {
  label: string;
  differs: boolean;
  /** True when nothing is recorded for any of the hotels. */
  unknown?: boolean;
  cells: React.ReactNode[];
}

const COLUMNS: Record<number, string> = {
  1: 'grid-cols-1 md:grid-cols-[190px_minmax(0,1fr)]',
  2: 'grid-cols-2 md:grid-cols-[190px_repeat(2,minmax(0,1fr))]',
  3: 'grid-cols-3 md:grid-cols-[190px_repeat(3,minmax(0,1fr))]',
};

const place = (hotel: ComparedHotel) => [hotel.area, CITY_NAMES[hotel.city]].filter(Boolean).join('، ');

function rowsOf(hotels: ComparedHotel[]): Row[] {
  return [
    {
      label: 'المكان',
      differs: valuesDiffer(hotels.map(place)),
      cells: hotels.map((hotel) => <span key={hotel.slug} className="flex gap-1.5"><MapPin aria-hidden size={18} className="mt-1 hidden shrink-0 sm:block" />{place(hotel)}</span>),
    },
    {
      label: 'النجوم',
      differs: valuesDiffer(hotels.map(({ stars }) => stars?.count)),
      cells: hotels.map(({ slug, stars }) => stars
        ? <span key={slug} className="flex items-center gap-1.5"><Star aria-hidden size={18} className="fill-star text-star" />{countStars(stars.count)}</span>
        : <FactValue key={slug} fact={undefined} />),
    },
    ...FACT_KEYS.map((key) => ({
      label: FACT_LABELS[key],
      differs: factsDiffer(hotels.map(({ facts }) => facts[key])),
      unknown: hotels.every(({ facts }) => (facts[key]?.state ?? 'unknown') === 'unknown'),
      cells: hotels.map(({ slug, facts }) => <FactValue key={slug} fact={facts[key]} />),
    })),
  ];
}

export function HotelCompare({ hotels }: { hotels: ComparedHotel[] }) {
  const address = useAddress();
  const { list, set } = useCompared();
  const [onlyDifferent, setOnlyDifferent] = useState(false);
  const [copied, setCopied] = useState<'yes' | 'no'>();
  const fromLink = readCompared(address);
  const slugs = fromLink ?? list.map(({ slug }) => slug);
  const shown = slugs.flatMap((slug) => hotels.find((hotel) => hotel.slug === slug) ?? []);
  const missing = slugs.length - shown.length;
  const saved = list.map(({ slug }) => slug).join(',');

  // Opened from the menu, without hotels in the address: put them there, so it can be shared.
  useEffect(() => {
    if (fromLink === null && saved) setAddress(`?hotels=${saved}`, 'replace');
  }, [fromLink, saved]);

  const comparing = shown.length > 1;
  useEffect(() => {
    if (comparing) count('compare');
  }, [comparing]);

  function remove(slug: string) {
    const left = shown.filter((hotel) => hotel.slug !== slug);
    set(left);
    setAddress(`?hotels=${left.map((hotel) => hotel.slug).join(',')}`, 'push');
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(new URL(comparePath(shown.map(({ slug }) => slug)), window.location.href).href);
      setCopied('yes');
    } catch {
      setCopied('no');
    }
  }

  const rows = rowsOf(shown);
  const visible = rows.filter(({ differs, unknown }) => (onlyDifferent ? differs : !unknown));
  const unknown = rows.filter((row) => row.unknown);
  const columns = COLUMNS[shown.length];

  return (
    <>
      <WatchLinks />
      {missing > 0 && <p role="status" className="mt-4 rounded-card bg-soft p-4">فيه فندق من اللي اخترتوهم مش موجود على الموقع دلوقتي، فشلناه من المقارنة.</p>}
      {shown.length < 2 && (
        <div className="mt-5 flex flex-col items-start gap-3 rounded-block bg-sky-tint p-6">
          <p className="text-lg">{shown.length === 0 ? `اختاروا فندقين أو ${MAX_COMPARED}، ودوسوا "قارنوه" عند كل واحد.` : 'اختاروا فندق كمان عشان تبان الفروق.'}</p>
          <Link href="/hotels/" className={button.primary}>اختاروا من الفنادق</Link>
        </div>
      )}
      {shown.length > 0 && (
        <>
          {shown.length > 1 && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" aria-pressed={onlyDifferent} onClick={() => setOnlyDifferent(!onlyDifferent)} className={button.toggle}>الفروق بس</button>
              <button type="button" onClick={share} className={button.toggle}>
                <Link2 aria-hidden size={19} />
                انسخوا لينك المقارنة
              </button>
              {shown.length < MAX_COMPARED && <Link href="/hotels/" className="inline-flex min-h-11 items-center underline">ضيفوا فندق كمان</Link>}
              <p role="status">{copied === 'yes' ? 'اللينك اتنسخ.' : copied === 'no' && 'ما اتنسخش. انسخوه من فوق، من شريط العنوان.'}</p>
            </div>
          )}
          {/* Roles are written out because a grid layout hides the table from some screen readers. */}
          <table role="table" aria-label="مقارنة الفنادق" className="mt-5 block">
            <thead role="rowgroup" className="block">
              <tr role="row" className={`grid gap-x-3 md:gap-x-6 ${columns}`}>
                <td role="cell" className="hidden md:block" />
                {shown.map((hotel) => (
                  <th key={hotel.slug} role="columnheader" scope="col" className="relative min-w-0 pb-3 text-start font-normal">
                    {hotel.photos?.[0]
                      ? <HotelPhoto photo={hotel.photos[0]} sizes="(min-width: 768px) 30vw, 50vw" className="aspect-[4/3] w-full rounded-card" />
                      : <PhotoPending plain className="aspect-[4/3] rounded-card" />}
                    <Link href={`/hotels/${hotel.slug}/`} className="mt-2 inline-flex min-h-11 items-center font-bold underline md:text-lg">{hotel.name}</Link>
                    <button type="button" onClick={() => remove(hotel.slug)} aria-label={`شيلوا ${hotel.name} من المقارنة`} className="absolute end-1 top-1 grid size-11 cursor-pointer place-items-center rounded-full bg-white">
                      <X aria-hidden size={19} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup" className="block">
              {visible.map(({ label, differs, cells }) => (
                <tr key={label} role="row" className={`grid gap-x-3 border-t border-line py-3 md:gap-x-6 ${columns}`}>
                  <th role="rowheader" scope="row" className="col-span-full text-start font-normal text-muted md:col-auto md:text-ink">
                    <Term>{label}</Term>{' '}
                    {differs && <span className="ms-2 rounded-full bg-sky-sheet px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap text-ink">فيه فرق</span>}
                  </th>
                  {cells.map((cell, i) => <td key={shown[i]?.slug} role="cell" className="min-w-0 text-[15px] wrap-break-word md:text-base">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {onlyDifferent && visible.length === 0 && <p className="mt-3">مفيش فروق في المعلومات اللي عارفينها.</p>}
          {unknown.length > 0 && (
            <p className="mt-4">
              <strong>لسه مش عارفين عن {shown.length === 1 ? 'الفندق ده' : 'أي فندق منهم'}:</strong>{' '}
              {unknown.map(({ label }, i) => <span key={label}>{i > 0 && '، '}<Term>{label}</Term></span>)}
            </p>
          )}
          {shown.length > 1 && <p className="mt-4 text-muted">المعلومة اللي لسه مش عارفينها ما بنحسبهاش فرق. المصادر والتواريخ في صفحة كل فندق.</p>}
        </>
      )}
    </>
  );
}
