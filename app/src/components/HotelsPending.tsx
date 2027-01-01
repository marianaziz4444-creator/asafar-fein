import Image from 'next/image';

/** Shown where hotels will be, while none is published yet. */
export function HotelsPending() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-block bg-sky-tint px-6 py-8 text-center">
      <Image src="/images/float.webp" alt="" width={800} height={581} className="h-32 w-auto" />
      <p className="text-lg font-semibold">أول الفنادق جاية قريب</p>
      <p className="max-w-[46ch]">بنراجع ترخيص كل فندق ومعلوماته قبل ما ننزّله هنا.</p>
    </div>
  );
}
