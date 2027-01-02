import Image from 'next/image';
import Link from 'next/link';
import { CityTile } from '@/components/CityTile';
import { Header } from '@/components/Header';
import { HotelGrid } from '@/components/HotelGrid';
import { HotelsPending } from '@/components/HotelsPending';
import { publicHotels } from '@/lib/catalogue';
import { CITIES, cityPath } from '@/lib/cities';

const TILES = [
  { image: 'tile-licensed', title: 'فنادق مترخّصة', text: 'بنراجع الترخيص قبل ما ننزّل أي فندق.' },
  { image: 'tile-dated', title: 'كل معلومة بتاريخها', text: 'جبناها منين وراجعناها إمتى.' },
  { image: 'tile-unknown', title: 'مش عارفين؟ هنقولكم', text: 'ما بنخمّنش، بنكتب إننا لسه بنسأل.' },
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
            {CITIES.map(({ city, name }) => (
              <Link
                key={city}
                href={cityPath(city)}
                className="flex min-h-14 items-center justify-center rounded-full bg-action px-8 font-semibold text-white hover:bg-action-hover"
              >
                {name}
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
        <p className="wrap mt-3">
          <Link href="/how-we-verify/" className="inline-flex min-h-11 items-center font-medium text-action underline">بنتأكد من الفندق إزاي؟</Link>
        </p>

        <section className="wrap mt-12" aria-labelledby="cities">
          <h2 id="cities" className="mb-3 text-2xl md:text-[28px]">تحبوا أنهي بحر؟</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {CITIES.map((city) => <CityTile key={city.city} city={city} />)}
          </div>
        </section>

        <section className="wrap mt-16" aria-labelledby="hotels">
          <h2 id="hotels" className="mb-5 text-2xl md:text-[28px]">فنادق راجعناها</h2>
          {hotels.length === 0 ? (
            <HotelsPending />
          ) : (
            <HotelGrid hotels={hotels} />
          )}
        </section>
      </main>
    </>
  );
}
