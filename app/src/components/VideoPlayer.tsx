'use client';

import { ExternalLink, Play } from 'lucide-react';
import { useRef, useState } from 'react';
import { playerUrl, type VideoLink } from '@/domain/video';

const NAMES = { youtube: 'يوتيوب', facebook: 'فيسبوك' };

/**
 * "photo" is an approved photo of the hotel, shown until the video starts. A tall video
 * takes its full height only then, so a list of them stays short.
 * Nothing is requested from YouTube or Facebook until the visitor presses play (P-13).
 */
export function VideoPlayer({ video, title, photo }: { video: VideoLink; title: string; photo?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string>();
  const name = NAMES[video.provider];

  return (
    <div className={src && video.vertical ? 'max-w-90' : ''}>
      <div
        ref={box}
        className={`relative overflow-hidden rounded-card ${src ? 'bg-ink' : 'bg-sky-sheet'} ${!src ? 'aspect-[4/3]' : video.vertical ? 'aspect-[9/16]' : 'aspect-video'}`}
      >
        {src ? (
          <iframe
            src={src}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share"
            allowFullScreen
            // YouTube refuses to play when it cannot see which site is asking.
            referrerPolicy="strict-origin-when-cross-origin"
            ref={(frame) => frame?.focus()}
            className="absolute inset-0 size-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setSrc(playerUrl(video, Math.min(box.current?.clientWidth ?? 328, video.vertical ? 360 : Infinity)))}
            className={`${photo ? 'on-photo text-white' : ''} absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3 p-4 text-center outline-offset-[-6px]`}
          >
            {photo && (
              <>
                <img src={photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                <span className="absolute inset-0 bg-ink/50" />
              </>
            )}
            <span className="relative grid size-16 place-items-center rounded-full bg-action text-white">
              <Play aria-hidden size={28} className="ms-1 fill-white" />
            </span>
            <span className="sr-only">شغّلوا الفيديو: {title}.</span>
            <span className="relative text-[15px]">لما تشغّلوه، {name} هيعرف إنكم فتحتوا الفيديو.</span>
          </button>
        )}
      </div>
      <a href={video.url} rel="noopener" className="inline-flex min-h-11 items-center gap-2 text-[15px] underline">
        <ExternalLink aria-hidden size={17} />
        مش شغال؟ افتحوه على {name}
        <span className="sr-only">: {title}</span>
      </a>
    </div>
  );
}
