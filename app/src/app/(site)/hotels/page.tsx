import { Header } from '@/components/Header';
import { HotelsPending } from '@/components/HotelsPending';
import { HotelSearch } from '@/features/HotelSearch';
import { listedHotels } from '@/lib/catalogue';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'فنادق الغردقة وشرم الشيخ',
  description: 'دوّروا على فنادق الغردقة وشرم الشيخ بالشط والأكل والخدمات، وكل معلومة بمصدرها وتاريخها.',
  path: '/hotels/',
});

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
