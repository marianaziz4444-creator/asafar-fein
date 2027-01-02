import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { HotelGrid } from '@/components/HotelGrid';
import { HotelsPending } from '@/components/HotelsPending';
import { publicHotels } from '@/lib/catalogue';
import { CITIES } from '@/lib/cities';
import { countHotels } from '@/lib/text';

export const metadata: Metadata = { title: 'فنادق الغردقة وشرم الشيخ' };

export default function HotelsPage() {
  return (
    <>
      <Header current="hotels" />
      <main id="main" className="wrap">
        <h1 className="mt-4 text-3xl md:text-4xl">فنادق الغردقة وشرم الشيخ</h1>
        {CITIES.map(({ city, name }) => {
          const hotels = publicHotels(city);
          return (
            <section key={city} id={city} className="scroll-mt-6 pt-10" aria-labelledby={`${city}-title`}>
              <h2 id={`${city}-title`} className="text-2xl md:text-[28px]">{name}</h2>
              {hotels.length === 0 ? (
                <div className="mt-4"><HotelsPending /></div>
              ) : (
                <>
                  <p className="mb-5 text-muted">{countHotels(hotels.length)}</p>
                  <HotelGrid hotels={hotels} />
                </>
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
