import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DemoNotice } from '@/components/DemoNotice';
import { Header } from '@/components/Header';
import { HotelDetails } from '@/components/HotelDetails';
import { publicHotel, publicHotels } from '@/lib/catalogue';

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
  return hotel ? { title: hotel.name, description: hotel.summary } : {};
}

export default async function HotelPage({ params }: Props) {
  const hotel = publicHotel((await params).slug);
  if (!hotel) notFound();

  return (
    <>
      <Header />
      <main id="main" className="md:wrap">
        <HotelDetails hotel={hotel}>
          <div className="mt-8"><DemoNotice /></div>
        </HotelDetails>
      </main>
    </>
  );
}
