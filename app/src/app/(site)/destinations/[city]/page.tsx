import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CityIntro } from '@/components/CityIntro';
import { CityTile } from '@/components/CityTile';
import { Header } from '@/components/Header';
import { HotelGrid } from '@/components/HotelGrid';
import { HotelsPending } from '@/components/HotelsPending';
import { StructuredData } from '@/components/StructuredData';
import { VideoGrid } from '@/components/VideoGrid';
import { cityIntro, publicHotels, publicVideos } from '@/lib/catalogue';
import { CITIES, cityPath } from '@/lib/cities';
import { countHotels } from '@/lib/text';
import { breadcrumbs, pageMetadata } from '@/lib/seo';

interface Props {
  params: Promise<{ city: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => CITIES.map(({ city }) => ({ city }));

const find = async (params: Props['params']) => {
  const { city } = await params;
  return CITIES.find((one) => one.city === city);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const city = await find(params);
  return city
    ? pageMetadata({ title: `فنادق ${city.name}`, description: `فنادق ${city.name} اللي راجعنا ترخيصها، وكل معلومة بمصدرها وتاريخها.`, path: cityPath(city.city) })
    : {};
}

export default async function CityPage({ params }: Props) {
  const city = await find(params);
  if (!city) notFound();
  const hotels = publicHotels(city.city);
  const videos = publicVideos().filter((video) => video.city === city.city).slice(0, 4);
  const intro = cityIntro(city.city);

  return (
    <>
      <StructuredData data={breadcrumbs([{ name: 'الرئيسية', path: '/' }, { name: `فنادق ${city.name}`, path: cityPath(city.city) }])} />
      <div className="relative h-90 overflow-hidden bg-ink md:h-105">
        <Image src={city.image} alt="" fill priority className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-ink/60 via-ink/25 to-ink/65" />
        <div className="relative flex h-full flex-col">
          <Header current={city.city} onPhoto />
          <div className="wrap mt-auto pb-7 text-white [text-shadow:0_2px_14px_#231a4a99] md:pb-9">
            <h1 className="text-4xl md:text-6xl">{city.name}</h1>
            <p className="mt-1 text-lg font-medium">من المناطق اللي بندوّر فيها: {city.areas.join('، ')}</p>
          </div>
        </div>
      </div>
      <main id="main" className="wrap">
        {intro && <div className="pt-8"><CityIntro intro={intro} /></div>}
        <section className="pt-10" aria-labelledby="hotels">
          <h2 id="hotels" className="text-2xl md:text-[28px]">فنادق راجعناها في {city.name}</h2>
          {hotels.length === 0 ? (
            <div className="mt-4"><HotelsPending /></div>
          ) : (
            <>
              <p className="mb-5 flex flex-wrap items-center gap-x-4 text-muted">
                {countHotels(hotels.length)}
                <Link href={`/hotels/?city=${city.city}`} className="inline-flex min-h-11 items-center font-medium text-action underline">اختاروا باللي يهمكم</Link>
              </p>
              <HotelGrid hotels={hotels} />
            </>
          )}
        </section>
        {videos.length > 0 && (
          <section className="mt-16" aria-labelledby="videos">
            <h2 id="videos" className="mb-5 text-2xl md:text-[28px]">فيديوهات من {city.name}</h2>
            <VideoGrid videos={videos} />
          </section>
        )}
        <section className="mt-16" aria-labelledby="other">
          <h2 id="other" className="mb-3 text-2xl md:text-[28px]">ولا تحبوا البحر التاني؟</h2>
          {CITIES.filter((one) => one !== city).map((one) => <CityTile key={one.city} city={one} />)}
        </section>
      </main>
    </>
  );
}
