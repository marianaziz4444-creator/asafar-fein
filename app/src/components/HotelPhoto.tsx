import type { Photo } from '@/domain/hotel';

interface Props {
  photo: Photo;
  sizes: string;
  className: string;
  /** True for the picture at the top of a page, which should load at once. */
  first?: boolean;
}

export function HotelPhoto({ photo, sizes, className, first }: Props) {
  return (
    <img
      src={photo.small}
      srcSet={photo.small === photo.src ? undefined : `${photo.small} 800w, ${photo.src} 1600w`}
      sizes={sizes}
      alt={photo.alt}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : undefined}
      className={`bg-sky-tint object-cover ${className}`}
    />
  );
}
