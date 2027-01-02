'use client';

import Link from 'next/link';
import { button } from '@/components/button';
import type { CardHotel } from '@/components/HotelCard';
import { HotelGrid } from '@/components/HotelGrid';
import { useFavourites } from './lists';

export function FavouriteHotels({ hotels }: { hotels: CardHotel[] }) {
  const { list, remove } = useFavourites();
  const shown = list.flatMap(({ slug }) => hotels.find((hotel) => hotel.slug === slug) ?? []);
  const gone = list.filter(({ slug }) => !hotels.some((hotel) => hotel.slug === slug));
  return (
    <>
      {list.length === 0 && (
        <div className="mt-5 flex flex-col items-start gap-3 rounded-block bg-sky-tint p-6">
          <p className="text-lg">لسه ما اخترتوش فنادق. دوسوا على القلب اللي على صورة أي فندق.</p>
          <Link href="/hotels/" className={button.primary}>شوفوا الفنادق</Link>
        </div>
      )}
      {shown.length > 0 && <div className="mt-6"><HotelGrid hotels={shown} /></div>}
      {gone.length > 0 && (
        <ul className="mt-8 rounded-card bg-soft p-5">
          {gone.map(({ slug, name }) => (
            <li key={slug} className="flex flex-wrap items-center gap-x-4">
              {name} مش موجود على الموقع دلوقتي.
              <button type="button" onClick={() => remove(slug)} className="min-h-11 cursor-pointer underline">شيلوه<span className="sr-only"> {name}</span></button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
