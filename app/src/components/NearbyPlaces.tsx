import { Camera, ExternalLink, FerrisWheel, Landmark, MapPin, Mountain, Route, Sailboat, TreePalm, Umbrella, WavesLadder, type LucideIcon } from 'lucide-react';
import { CATEGORIES, formatDistance, type Activity, type Category } from '@/domain/places';
import { formatDate } from '@/lib/text';
import { HotelPhoto } from './HotelPhoto';

const ICONS: Record<Category, LucideIcon> = {
  beach: Umbrella, diving: WavesLadder, water: Sailboat, desert: Mountain, sights: Camera, museum: Landmark, family: FerrisWheel, nature: TreePalm,
};

/** One place. The admin shows it too, before it goes out. Without a picture it stays a card of words, never a stand-in photo. */
export function PlaceCard({ place, km }: { place: Activity; km?: number }) {
  const Icon = ICONS[place.category];
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-white">
      {place.photo && <HotelPhoto photo={place.photo} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[3/2] w-full" />}
      <div className="flex grow flex-col gap-2 p-5">
        <p className="flex items-center gap-2 text-[15px] text-muted">
          <Icon aria-hidden size={20} className="shrink-0 text-sky-icon" />
          {[CATEGORIES[place.category], place.area].filter(Boolean).join('، ')}
        </p>
        <h3 className="text-xl">{place.name}</h3>
        {km !== undefined && (
          <p className="flex items-center gap-2 font-semibold">
            <MapPin aria-hidden size={20} className="shrink-0" />
            {place.route ? `نقطة البداية على بعد ${formatDistance(km)}` : `على بعد ${formatDistance(km)}`}
          </p>
        )}
        <p>{place.description}</p>
        {place.route && (
          <p className="flex gap-2">
            <Route aria-hidden size={20} className="mt-1 shrink-0" />
            <span>الرحلة بتكمّل بعيد عن الفندق: {place.route}</span>
          </p>
        )}
        {place.operator && <p>{place.kind === 'operator' ? 'شركة بتنظّمه' : 'الجهة المسؤولة'}: {place.operator}</p>}
        <div className="mt-auto pt-1">
          {place.officialUrl && (
            <a href={place.officialUrl} rel="noopener" className="inline-flex min-h-11 items-center gap-2 font-medium text-action underline">
              <ExternalLink aria-hidden size={18} />
              الموقع الرسمي<span className="sr-only"> لـ {place.name}</span>
            </a>
          )}
          <p className="text-[15px] text-muted">المصدر: {place.source}، {formatDate(place.checkedOn)}</p>
          {place.photo?.credit && <p className="text-[15px] text-muted">الصورة من: {place.photo.credit}</p>}
        </div>
      </div>
    </article>
  );
}

/** Nearest first. */
export function NearbyPlaces({ places }: { places: { place: Activity; km: number }[] }) {
  return (
    <section className="mt-9" aria-labelledby="nearby">
      <h2 id="nearby" className="text-2xl md:text-[28px]">تعملوا إيه قريب من الفندق؟</h2>
      <p className="mt-1 text-muted">المسافة في خط مستقيم، فالطريق نفسه هيبقى أطول. اسألوا عن المواعيد والأسعار قبل ما تروحوا.</p>
      <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {places.map(({ place, km }) => <li key={place.name}><PlaceCard place={place} km={km} /></li>)}
      </ul>
    </section>
  );
}
