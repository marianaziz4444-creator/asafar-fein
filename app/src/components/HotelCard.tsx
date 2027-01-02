import { MapPin, Star, Utensils, Waves } from 'lucide-react';
import Link from 'next/link';
import type { Hotel } from '@/domain/hotel';
import { countStars, Term } from '@/lib/text';
import { CompareButton, FavouriteButton } from '@/features/buttons';
import { HotelPhoto } from './HotelPhoto';
import { PhotoPending } from './PhotoPending';

function line(hotel: Pick<Hotel, 'facts'>, key: 'beach' | 'meals', question: string): string {
  const fact = hotel.facts[key];
  if (fact?.state === 'yes') return fact.detail ?? question;
  if (fact?.state === 'no') return `مفيش ${question}`;
  if (fact?.state === 'na') return `${question}: مش بينطبق هنا`;
  return `${question}؟ لسه مش عارفين`;
}

/** What a card shows, so that lists do not carry whole hotel records to the browser. */
export type CardHotel = Pick<Hotel, 'slug' | 'name' | 'area' | 'stars' | 'facts' | 'photos'>;

export function HotelCard({ hotel }: { hotel: CardHotel }) {
  return (
    <article className="relative flex flex-col gap-1">
      {hotel.photos?.[0] ? (
        <HotelPhoto photo={hotel.photos[0]} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="mb-2 aspect-[4/3] rounded-card" />
      ) : (
        <PhotoPending className="mb-2 aspect-[4/3] rounded-card" />
      )}
      <div className="flex items-center justify-between gap-3 text-[15px]">
        <span className="flex items-center gap-1 text-muted">
          <MapPin aria-hidden size={17} className="text-action" />
          {hotel.area}
        </span>
        {hotel.stars && (
          <span className="flex items-center gap-1 font-semibold whitespace-nowrap">
            {countStars(hotel.stars.count)}
            <Star aria-hidden size={16} className="fill-star text-star" />
          </span>
        )}
      </div>
      <h3 className="text-lg">
        <Link href={`/hotels/${hotel.slug}/`} className="after:absolute after:inset-0">
          {hotel.name}
        </Link>
      </h3>
      <p className="flex items-center gap-2">
        <Waves aria-hidden size={18} className="shrink-0 text-action" />
        <span>{hotel.facts.beach?.state === 'yes' ? 'شط ' : ''}<Term>{line(hotel, 'beach', 'شط')}</Term></span>
      </p>
      <p className="flex items-center gap-2">
        <Utensils aria-hidden size={18} className="shrink-0 text-action" />
        <span><Term>{line(hotel, 'meals', 'أكل')}</Term></span>
      </p>
      <FavouriteButton hotel={hotel} className="absolute start-3 top-3 z-1" />
      <CompareButton hotel={hotel} className="relative z-1 mt-auto self-start" />
    </article>
  );
}
