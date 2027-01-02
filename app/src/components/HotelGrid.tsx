import { HotelCard, type CardHotel } from './HotelCard';

/** "beside" is for a grid that shares its width with the filters. */
export function HotelGrid({ hotels, beside = false }: { hotels: CardHotel[]; beside?: boolean }) {
  return (
    <div className={`grid gap-8 sm:grid-cols-2 ${beside ? 'xl:grid-cols-3' : 'lg:grid-cols-4'}`}>
      {hotels.map((hotel) => <HotelCard key={hotel.slug} hotel={hotel} />)}
    </div>
  );
}
