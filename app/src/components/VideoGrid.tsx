import Link from 'next/link';
import type { PublicVideo } from '@/domain/video';
import { cityPath } from '@/lib/cities';
import { CITY_NAMES, formatDate } from '@/lib/text';
import { VideoPlayer } from './VideoPlayer';

/** "place" says which hotel or city each video shows; a hotel's own page does not need it. */
export function VideoGrid({ videos, place = true }: { videos: PublicVideo[]; place?: boolean }) {
  return (
    <ul className="grid items-start gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {videos.map(({ link, title, summary, city, hotel, credit, filmedOn, poster }) => (
        <li key={link.url}>
          <VideoPlayer video={link} title={title} poster={poster} photo={hotel?.photo} />
          <h3 className="text-lg">{title}</h3>
          {summary && <p>{summary}</p>}
          <p className="text-[15px] text-muted">
            {credit ? `تصوير: ${credit}` : 'من تصويرنا'}{filmedOn && `، ${formatDate(filmedOn)}`}
          </p>
          {place && (
            <Link href={hotel ? `/hotels/${hotel.slug}/` : cityPath(city)} className="inline-flex min-h-11 items-center font-medium text-action underline">
              {hotel ? hotel.name : `فنادق ${CITY_NAMES[city]}`}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
