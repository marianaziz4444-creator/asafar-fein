'use client';

import { button } from '@/components/button';
import { VideoGrid } from '@/components/VideoGrid';
import type { PublicVideo } from '@/domain/video';
import { CITY_NAMES } from '@/lib/text';
import { setAddress, useAddress, WatchLinks } from './address';

const CITIES = ['hurghada', 'sharm'] as const;

export function VideoLibrary({ videos }: { videos: PublicVideo[] }) {
  const asked = new URLSearchParams(useAddress()).get('city');
  const withVideos = CITIES.filter((city) => videos.some((video) => video.city === city));
  const city = withVideos.find((one) => one === asked);
  return (
    <>
      <WatchLinks />
      {withVideos.length > 1 && (
        <div role="group" aria-label="المدينة" className="mt-5 flex flex-wrap gap-3">
          <button type="button" aria-pressed={!city} onClick={() => setAddress('', 'push')} className={button.toggle}>الكل</button>
          {withVideos.map((one) => (
            <button key={one} type="button" aria-pressed={city === one} onClick={() => setAddress(`?city=${one}`, 'push')} className={button.toggle}>{CITY_NAMES[one]}</button>
          ))}
        </div>
      )}
      <div className="mt-6"><VideoGrid videos={city ? videos.filter((video) => video.city === city) : videos} /></div>
    </>
  );
}
