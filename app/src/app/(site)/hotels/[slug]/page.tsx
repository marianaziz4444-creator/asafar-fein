import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { HotelDetails } from '@/components/HotelDetails';
import { HotelGrid } from '@/components/HotelGrid';
import { NearbyPlaces } from '@/components/NearbyPlaces';
import { StructuredData } from '@/components/StructuredData';
import { VideoGrid } from '@/components/VideoGrid';
import { CompareButton, FavouriteButton } from '@/features/buttons';
import { ReportForm } from '@/features/ReportForm';
import { placesNear, publicHotel, publicHotels, publicVideos } from '@/lib/catalogue';
import { cityPath } from '@/lib/cities';
import { breadcrumbs, hotelData, pageMetadata, shorten } from '@/lib/seo';
import { REPORTS_OPEN } from '@/lib/site';
import { CITY_NAMES } from '@/lib/text';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = publicHotels().map(({ slug }) => ({ slug }));
  // A static export refuses an empty list. Without this, suspending the last
  // hotel would fail the build and leave that hotel online.
  return slugs.length > 0 ? slugs : [{ slug: 'none' }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hotel = publicHotel((await params).slug);
  return hotel
    ? pageMetadata({
        title: `${hotel.name}، ${CITY_NAMES[hotel.city]}`,
        description: shorten(hotel.summary),
        path: `/hotels/${hotel.slug}/`,
        image: hotel.photos?.[0]?.share,
      })
    : {};
}

export default async function HotelPage({ params }: Props) {
  const hotel = publicHotel((await params).slug);
  if (!hotel) notFound();

  const others = publicHotels(hotel.city).filter(({ slug }) => slug !== hotel.slug).slice(0, 4);
  const videos = publicVideos().filter((video) => video.hotel?.slug === hotel.slug);

  const places = placesNear(hotel.slug);

  return (
    <>
      <StructuredData data={hotelData(hotel)} />
      <StructuredData
        data={breadcrumbs([
          { name: 'الرئيسية', path: '/' },
          { name: `فنادق ${CITY_NAMES[hotel.city]}`, path: cityPath(hotel.city) },
          { name: hotel.name, path: `/hotels/${hotel.slug}/` },
        ])}
      />
      <Header />
      <main id="main" className="md:wrap">
        <HotelDetails
          hotel={hotel}
          actions={<><FavouriteButton hotel={hotel} labelled /><CompareButton hotel={hotel} /></>}
          nearby={places.length > 0 && <NearbyPlaces places={places} />}
          videos={videos.length > 0 && (
            <section className="mt-9" aria-labelledby="videos">
              <h2 id="videos" className="mb-3 text-2xl md:text-[28px]">شوفوا الفندق بالفيديو</h2>
              <VideoGrid videos={videos} place={false} />
            </section>
          )}
        />
        {REPORTS_OPEN && <div className="mt-9 px-4 md:px-0"><ReportForm hotel={hotel.slug} /></div>}
        {others.length > 0 && (
          <section className="mt-14 px-4 md:px-0" aria-labelledby="others">
            <h2 id="others" className="mb-5 text-2xl md:text-[28px]">فنادق تانية في {CITY_NAMES[hotel.city]}</h2>
            <HotelGrid hotels={others} />
          </section>
        )}
      </main>
    </>
  );
}
