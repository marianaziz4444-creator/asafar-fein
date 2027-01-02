import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { HotelsPending } from '@/components/HotelsPending';
import { HotelSearch } from '@/features/HotelSearch';
import { listedHotels } from '@/lib/catalogue';

export const metadata: Metadata = { title: 'فنادق الغردقة وشرم الشيخ' };

export default function HotelsPage() {
  const hotels = listedHotels();
  return (
    <>
      <Header current="hotels" />
      <main id="main" className="wrap">
        <h1 className="mt-4 text-3xl md:text-4xl">فنادق الغردقة وشرم الشيخ</h1>
        {hotels.length === 0 ? <div className="mt-6"><HotelsPending /></div> : <HotelSearch hotels={hotels} />}
      </main>
    </>
  );
}
