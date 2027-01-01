import { Camera } from 'lucide-react';
import Image from 'next/image';

/** Holds a hotel's picture place until an approved photo of that hotel exists. */
export function PhotoPending({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-sky-tint ${className}`}>
      <Image src="/images/float.webp" alt="" width={800} height={581} className="absolute inset-x-0 top-[17%] mx-auto h-[72%] w-auto" />
      <span className="absolute end-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-semibold">
        <Camera aria-hidden size={17} />
        الصور جاية قريب
      </span>
    </div>
  );
}
