import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { HotelCard } from '@/components/HotelCard';
import { HotelsPending } from '@/components/HotelsPending';
import type { City } from '@/domain/hotel';
import { publicHotels } from '@/lib/catalogue';
import { CITY_NAMES, countHotels } from '@/lib/text';

export const metadata: Metadata = { title: 'فنادق الغردقة وشرم الشيخ' };

const CITIES: City[] = ['hurghada', 'sharm'];

export default function HotelsPage() {
  return (
    <>
      <Header current="hotels" />
      <main id="main" className="wrap">
        <h1 className="mt-4 text-3xl md:text-4xl">فنادق الغردقة وشرم الشيخ</h1>
        {CITIES.map((city) => {
          const hotels = publicHotels(city);
          return (
            <section key={city} id={city} className="scroll-mt-6 pt-10" aria-labelledby={`${city}-title`}>
              <h2 id={`${city}-title`} className="text-2xl md:text-[28px]">{CITY_NAMES[city]}</h2>
              {hotels.length === 0 ? (
                <div className="mt-4"><HotelsPending /></div>
              ) : (
                <>
                  <p className="mb-5 text-muted">{countHotels(hotels.length)}</p>
                  <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {hotels.map((hotel) => <HotelCard key={hotel.slug} hotel={hotel} />)}
                  </div>
                </>
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
