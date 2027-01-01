import Image from 'next/image';

export function Footer() {
  return (
    <footer className="mt-16 bg-soft">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-12 gap-y-5 py-8">
        <div className="flex items-center gap-5">
          <Image src="/images/logo.webp" alt="" width={1236} height={1126} className="h-24 w-auto shrink-0" />
          <p>بنساعدكم تقارنوا وتختاروا. الحجز بيتم على موقع الفندق نفسه.</p>
        </div>
        <ul className="flex gap-6">
          <li>
            <a className="inline-flex min-h-11 items-center underline" href="https://www.facebook.com/asafr.fyn">فيسبوك</a>
          </li>
          <li>
            <a className="inline-flex min-h-11 items-center underline" href="https://www.youtube.com/@asafer_fen">يوتيوب</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
