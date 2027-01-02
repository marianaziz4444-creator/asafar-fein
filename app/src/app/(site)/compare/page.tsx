import { Header } from '@/components/Header';
import { HotelCompare } from '@/features/HotelCompare';
import { listedHotels } from '@/lib/catalogue';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'المقارنة',
  description: 'حطوا لحد 3 فنادق جنب بعض، وشوفوا الفروق.',
  path: '/compare/',
  personal: true,
});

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
