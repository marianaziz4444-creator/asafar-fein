'use client';

import { ExternalLink, Play } from 'lucide-react';
import { useRef, useState } from 'react';
import { playerUrl, type VideoLink } from '@/domain/video';

const NAMES = { youtube: 'يوتيوب', facebook: 'فيسبوك' };

/** Nothing is requested from YouTube or Facebook until the visitor presses play (P-13). */
export function VideoPlayer({ video, title }: { video: VideoLink; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string>();
  const name = NAMES[video.provider];

  return (
    <div className={video.vertical ? 'max-w-90' : ''}>
      <div
        ref={box}
        className={`relative overflow-hidden rounded-card bg-ink text-white ${video.vertical ? 'aspect-[9/16]' : 'aspect-video'}`}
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
            onClick={() => setSrc(playerUrl(video, box.current?.clientWidth ?? 328))}
            className="on-photo absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-4 p-5 text-center outline-offset-[-6px] focus-visible:outline-white"
          >
            <span className="grid size-18 place-items-center rounded-full bg-action">
              <Play aria-hidden size={32} className="ms-1 fill-white" />
            </span>
            <span className="text-lg font-semibold">{title}</span>
            <span className="text-[15px]">لما تشغّلوه، {name} هيعرف إنكم فتحتوا الفيديو.</span>
          </button>
        )}
      </div>
      <a href={video.url} rel="noopener" className="mt-1 inline-flex min-h-11 items-center gap-2 underline">
        <ExternalLink aria-hidden size={18} />
        مش شغال؟ افتحوه على {name}
      </a>
    </div>
  );
}
