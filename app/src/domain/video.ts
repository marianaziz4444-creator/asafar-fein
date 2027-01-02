import type { City } from './hotel';

export interface VideoLink {
  provider: 'youtube' | 'facebook';
  /** Clean public address, also used for the "open it there" link. */
  url: string;
  /** Only YouTube players need it. */
  id?: string;
  vertical: boolean;
}

/** A published video as the pages use it. */
export interface PublicVideo {
  title: string;
  summary?: string;
  link: VideoLink;
  city: City;
  /** Set when it shows one hotel, and only if that hotel is public. */
  hotel?: { slug: string; name: string; photo?: string };
  /** The video's own picture, kept on our side. */
  poster?: string;
  /** The maker's name when the video is not ours. */
  credit?: string;
  /** ISO date, YYYY-MM-DD. */
  filmedOn?: string;
}

const YOUTUBE_ID = /^[\w-]{11}$/;

/** Accepts only single-video links from the two approved sites. */
export function parseVideoUrl(value: string): VideoLink | undefined {
  let link: URL;
  try {
    link = new URL(value.trim());
  } catch {
    return undefined;
  }
  if (link.protocol !== 'https:') return undefined;
  const host = link.hostname.replace(/^(www|m)\./, '');
  const [first = '', second = '', third = ''] = link.pathname.split('/').filter(Boolean);

  if (host === 'youtube.com' || host === 'youtu.be') {
    const short = host === 'youtube.com' && first === 'shorts';
    const id = host === 'youtu.be' ? first : short ? second : first === 'watch' ? link.searchParams.get('v') ?? '' : '';
    if (!YOUTUBE_ID.test(id)) return undefined;
    const url = short ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`;
    return { provider: 'youtube', id, url, vertical: short };
  }

  if (host === 'facebook.com') {
    if (first === 'reel' && /^\d+$/.test(second)) {
      return { provider: 'facebook', url: `https://www.facebook.com/reel/${second}`, vertical: true };
    }
    if (/^[\w.-]+$/.test(first) && second === 'videos' && /^\d+$/.test(third)) {
      return { provider: 'facebook', url: `https://www.facebook.com/${first}/videos/${third}`, vertical: false };
    }
  }
  return undefined;
}

/** Address of the provider's own player. Width is the space available in pixels. */
export function playerUrl(video: VideoLink, width: number): string {
  if (video.provider === 'youtube') {
    return `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0&hl=ar`;
  }
  const w = Math.round(width);
  const query = new URLSearchParams({
    href: video.url,
    show_text: 'false',
    autoplay: 'true',
    width: String(w),
    height: String(Math.round(video.vertical ? (w * 16) / 9 : (w * 9) / 16)),
  });
  return `https://www.facebook.com/plugins/video.php?${query}`;
}
