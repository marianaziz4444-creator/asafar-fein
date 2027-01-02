import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { FavouriteHotels } from '@/features/FavouriteHotels';
import { listedHotels } from '@/lib/catalogue';

export const metadata: Metadata = { title: 'المفضلة' };

export default function FavouritesPage() {
  return (
    <>
      <Header current="favourites" />
      <main id="main" className="wrap">
        <h1 className="mt-4 text-3xl md:text-4xl">المفضلة</h1>
        <p className="mt-1">محفوظة على الجهاز ده بس، ومن غير حساب. لو مسحتوا بيانات المتصفح هتتمسح.</p>
        <FavouriteHotels hotels={listedHotels()} />
      </main>
    </>
  );
}
