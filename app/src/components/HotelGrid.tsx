import type { Hotel } from '@/domain/hotel';
import { HotelCard } from './HotelCard';

export function HotelGrid({ hotels }: { hotels: Hotel[] }) {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {hotels.map((hotel) => <HotelCard key={hotel.slug} hotel={hotel} />)}
    </div>
  );
}
