import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { HotelCard } from '@/components/HotelCard';
import { HotelsPending } from '@/components/HotelsPending';
import type { City } from '@/domain/hotel';
import { publicHotels } from '@/lib/catalogue';
import { CITY_NAMES } from '@/lib/text';

const TILES = [
  { image: 'tile-licensed', title: 'فنادق مترخّصة', text: 'بنراجع الترخيص قبل ما ننزّل أي فندق.' },
  { image: 'tile-dated', title: 'كل معلومة بتاريخها', text: 'جبناها منين وراجعناها إمتى.' },
  { image: 'tile-unknown', title: 'مش عارفين؟ هنقولكم', text: 'ما بنخمّنش، بنكتب إننا لسه بنسأل.' },
];

const CITIES: { city: City; image: string; areas: string }[] = [
  { city: 'hurghada', image: 'city-hurghada', areas: 'سهل حشيش، مكادي باي، وسط الغردقة' },
  { city: 'sharm', image: 'city-sharm', areas: 'نبق، خليج نعمة، شرم المية' },
];

export default function HomePage() {
  const hotels = publicHotels().slice(0, 4);
  return (
    <>
      <div className="relative h-[520px] overflow-hidden bg-ink md:h-[560px]">
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/home-hero-mobile.webp" />
          <img src="/images/home-hero.webp" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        </picture>
        <div className="absolute inset-0 bg-linear-to-b from-ink/50 via-ink/30 to-ink/20" />
        <div className="relative">
          <Header current="home" onPhoto />
          <div className="wrap pt-12 text-center text-white [text-shadow:0_2px_14px_#231a4a99]">
            <h1 className="text-4xl md:text-6xl">رايحين فين المرة دي؟</h1>
            <p className="mt-2 text-lg font-medium md:text-xl">قارنوا فنادق الغردقة وشرم الشيخ قبل ما تحجزوا</p>
          </div>
        </div>
      </div>

      <main id="main">
        <div className="wrap">
          <nav
            aria-label="اختاروا المدينة"
            className="relative mx-auto -mt-12 flex max-w-2xl flex-col gap-2 rounded-block bg-white p-3.5 shadow-search md:flex-row md:items-center md:rounded-full md:ps-7"
          >
            <p className="px-2 font-semibold md:flex-1">اختاروا المدينة:</p>
            {CITIES.map(({ city }) => (
              <Link
                key={city}
                href={`/hotels/#${city}`}
                className="flex min-h-14 items-center justify-center rounded-full bg-action px-8 font-semibold text-white hover:bg-action-hover"
              >
                {CITY_NAMES[city]}
              </Link>
            ))}
          </nav>
        </div>

        <ul className="wrap mt-10 grid gap-4 md:grid-cols-3">
          {TILES.map((tile) => (
            <li key={tile.image} className="flex items-center gap-3 rounded-card bg-soft p-4">
              <Image src={`/images/${tile.image}.webp`} alt="" width={68} height={68} className="shrink-0" />
              <div>
                <h2 className="text-base">{tile.title}</h2>
                <p className="text-[15px]">{tile.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <section className="wrap mt-16" aria-labelledby="cities">
          <h2 id="cities" className="mb-3 text-2xl md:text-[28px]">تحبوا أنهي بحر؟</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {CITIES.map(({ city, image, areas }) => (
              <Link key={city} href={`/hotels/#${city}`} className="group relative block rounded-block pb-7 text-white no-underline">
                <span className="relative block h-75 overflow-hidden rounded-block md:h-95">
                  <Image
                    src={`/images/${image}.webp`}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-ink/80 from-40% to-transparent px-7 pt-18 pb-12">
                    <strong className="text-3xl leading-snug">{CITY_NAMES[city]}</strong>
                    <span>{areas}</span>
                  </span>
                </span>
                <span className="absolute start-7 bottom-0 flex items-center gap-3.5 rounded-full border-4 border-white bg-ink py-2 ps-6 pe-2.5 font-semibold">
                  شوفوا الفنادق
                  <span className="grid size-10 place-items-center rounded-full bg-sky-accent text-ink">
                    <ArrowLeft aria-hidden size={18} strokeWidth={2.5} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="wrap mt-16" aria-labelledby="hotels">
          <h2 id="hotels" className="mb-5 text-2xl md:text-[28px]">فنادق راجعناها</h2>
          {hotels.length === 0 ? (
            <HotelsPending />
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {hotels.map((hotel) => <HotelCard key={hotel.slug} hotel={hotel} />)}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
