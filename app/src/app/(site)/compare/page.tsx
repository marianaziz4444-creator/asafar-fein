import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { HotelCompare } from '@/features/HotelCompare';
import { listedHotels } from '@/lib/catalogue';

export const metadata: Metadata = { title: 'المقارنة' };

export default function ComparePage() {
  return (
    <>
      <Header />
      <main id="main" className="wrap">
        <h1 className="mt-4 text-3xl md:text-4xl">قارنوا بين الفنادق</h1>
        <HotelCompare hotels={listedHotels()} />
      </main>
    </>
  );
}
