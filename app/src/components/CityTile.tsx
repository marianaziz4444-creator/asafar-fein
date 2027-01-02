import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { type CITIES, cityPath } from '@/lib/cities';

/** A large picture that opens a city's page. */
export function CityTile({ city: { city, name, image, areas } }: { city: (typeof CITIES)[number] }) {
  return (
    <Link href={cityPath(city)} className="group relative block rounded-block pb-7 text-white no-underline">
      <span className="relative block h-75 overflow-hidden rounded-block md:h-95">
        <Image src={image} alt="" fill className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        <span className="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-ink/80 from-40% to-transparent px-7 pt-18 pb-12">
          <strong className="text-3xl leading-snug">{name}</strong>
          <span>{areas.join('، ')}</span>
        </span>
      </span>
      <span className="absolute start-7 bottom-0 flex items-center gap-3.5 rounded-full border-4 border-white bg-ink py-2 ps-6 pe-2.5 font-semibold">
        شوفوا الفنادق
        <span className="grid size-10 place-items-center rounded-full bg-sky-accent text-ink">
          <ArrowLeft aria-hidden size={18} strokeWidth={2.5} />
        </span>
      </span>
    </Link>
  );
}
