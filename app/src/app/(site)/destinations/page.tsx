import type { Metadata } from 'next';
import { CityTile } from '@/components/CityTile';
import { Header } from '@/components/Header';
import { CITIES } from '@/lib/cities';

export const metadata: Metadata = {
  title: 'المدن',
  description: 'اختاروا بين الغردقة وشرم الشيخ، وشوفوا الفنادق اللي راجعناها في كل مدينة.',
};

export default function DestinationsPage() {
  return (
    <>
      <Header />
      <main id="main" className="wrap">
        <h1 className="mt-4 mb-5 text-3xl md:text-4xl">رايحين أنهي مدينة؟</h1>
        <div className="grid gap-6 md:grid-cols-2">
          {CITIES.map((city) => <CityTile key={city.city} city={city} />)}
        </div>
      </main>
    </>
  );
}
