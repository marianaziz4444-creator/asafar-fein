import { Baby, ExternalLink, MapPin, ShieldCheck, Star, Utensils, Waves, WavesLadder } from 'lucide-react';
import Link from 'next/link';
import { FACT_KEYS, type FactKey, type Hotel } from '@/domain/hotel';
import { CITY_NAMES, FACT_LABELS, formatDate, Term } from '@/lib/text';
import { button } from './button';
import { FactValue } from './FactValue';
import { HotelPhoto } from './HotelPhoto';
import { PhotoPending } from './PhotoPending';

const MAIN_FACTS: { key: FactKey; Icon: typeof Waves }[] = [
  { key: 'beach', Icon: Waves },
  { key: 'meals', Icon: Utensils },
  { key: 'aquaPark', Icon: WavesLadder },
  { key: 'kidsClub', Icon: Baby },
];
const OTHER_FACTS = FACT_KEYS.filter((key) => !MAIN_FACTS.some((main) => main.key === key));

/** The body of a hotel page. The admin preview shows this same component. */
export function HotelDetails({ hotel }: { hotel: Hotel }) {
  const [cover, ...more] = hotel.photos ?? [];
  const credits = [...new Set(hotel.photos?.map((photo) => photo.credit).filter(Boolean))];
  return (
    <>
      {cover ? (
        <HotelPhoto photo={cover} sizes="(min-width: 1280px) 1200px, 100vw" first className="h-75 w-full md:h-115 md:rounded-block" />
      ) : (
        <PhotoPending className="h-75 pb-6 md:rounded-block md:pb-0" />
      )}

      <section className="relative -mt-8 grid items-center gap-7 rounded-block bg-sky-sheet px-4 py-5 md:mt-4 md:p-7 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <Link href="/hotels/" className="inline-flex min-h-11 items-center">كل الفنادق</Link>
          <h1 className="text-3xl md:text-5xl">{hotel.name}</h1>
          <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[17px]">
            {hotel.stars && (
              <span className="flex items-center gap-2">
                <Star aria-hidden size={19} className="fill-star text-star" />
                {hotel.stars.count} نجوم في {hotel.stars.source}
              </span>
            )}
            <span className="flex items-center gap-2">
              <MapPin aria-hidden size={20} />
              {[hotel.area, CITY_NAMES[hotel.city]].filter(Boolean).join('، ')}
            </span>
          </div>
          <p className="mt-3 max-w-[62ch] text-[17px]">{hotel.summary}</p>
        </div>
        <div className="flex flex-col gap-4 rounded-card bg-white p-5 text-center">
          <dl className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 lg:grid-cols-2">
            {MAIN_FACTS.map(({ key, Icon }) => (
              <div key={key} className="flex flex-col items-center gap-1 text-[15px]">
                <Icon aria-hidden size={32} strokeWidth={1.8} className="text-sky-icon" />
                <dt className="font-semibold"><Term>{FACT_LABELS[key]}</Term></dt>
                <dd><FactValue fact={hotel.facts[key]} /></dd>
              </div>
            ))}
          </dl>
          {hotel.officialUrl && (
            <a href={hotel.officialUrl} className={button.primary} rel="noopener">
              <ExternalLink aria-hidden size={20} />
              افتحوا موقع الفندق
            </a>
          )}
        </div>
      </section>

      <div className="px-4 md:px-0">
        {hotel.recentConfirmation && (
          <p className="mt-7 flex gap-2">
            <ShieldCheck aria-hidden size={24} className="shrink-0 text-success" />
            <span>
              آخر مرة راجعنا الفندق كانت يوم {formatDate(hotel.recentConfirmation.on)}. ده معناه إن الفندق موجود ومترخّص، مش إننا بنضمن مستواه.
            </span>
          </p>
        )}

        {cover && (
          <section className="mt-9" aria-labelledby="photos">
            <h2 id="photos" className={more.length > 0 ? 'text-2xl md:text-[28px]' : 'sr-only'}>صور الفندق</h2>
            {more.length > 0 && (
              <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                {more.map((photo) => (
                  <li key={photo.src}>
                    <HotelPhoto photo={photo} sizes="(min-width: 768px) 33vw, 50vw" className="aspect-[4/3] w-full rounded-card" />
                  </li>
                ))}
              </ul>
            )}
            {credits.length > 0 && <p className="mt-2 text-[15px] text-muted">الصور من: {credits.join('، ')}</p>}
          </section>
        )}

        <section className="mt-9" aria-labelledby="facts">
          <h2 id="facts" className="text-2xl md:text-[28px]">فيه إيه في الفندق؟</h2>
          <dl className="mt-1 grid md:grid-cols-2 md:gap-x-10">
            {OTHER_FACTS.map((key) => {
              const fact = hotel.facts[key];
              return (
                <div key={key} className="flex items-start justify-between gap-3 border-b border-line py-3">
                  <dt><Term>{FACT_LABELS[key]}</Term></dt>
                  <dd className="text-end">
                    <FactValue fact={fact} />
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        <section className="mt-9" aria-labelledby="sources">
          <h2 id="sources" className="text-2xl md:text-[28px]">جبنا المعلومات منين؟</h2>
          <ul className="mt-2 flex flex-col gap-1">
            {[...new Set(
              Object.values(hotel.facts)
                .filter((f) => f.source && f.checkedOn)
                .map((f) => `${f.source}، ${formatDate(f.checkedOn as string)}`),
            )].map((text) => <li key={text}>{text}</li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
