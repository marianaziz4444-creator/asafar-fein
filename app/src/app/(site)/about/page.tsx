import Image from 'next/image';
import Link from 'next/link';
import { button } from '@/components/button';
import { Header } from '@/components/Header';
import { ReportForm } from '@/features/ReportForm';
import { pageMetadata } from '@/lib/seo';
import { REPORTS_OPEN } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'عن الموقع',
  description: 'أسافر فين؟ بيساعدكم تقارنوا فنادق الغردقة وشرم الشيخ بمعلومات ليها مصدر وتاريخ.',
  path: '/about/',
});

const POINTS = [
  { title: 'بنعمل إيه؟', text: 'بنجمع معلومات فنادق الغردقة وشرم الشيخ، ونكتب جنب كل معلومة جبناها منين وإمتى، عشان تختاروا وإنتم مطمنين.' },
  { title: 'الحجز فين؟', text: 'على موقع الفندق نفسه. إحنا ما بناخدش حجوزات ولا فلوس منكم، وما بنعرضش أسعار.' },
  { title: 'الفنادق مترتبة إزاي؟', text: 'بالاسم، ولو بتدوّروا على حاجة معينة، الأقرب للي كتبتوه الأول. الترتيب مش معناه إن فندق أحسن من التاني.' },
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main id="main" className="wrap">
        <div className="mt-4 grid items-center gap-8 rounded-block bg-sky-tint p-6 md:grid-cols-[1fr_auto] md:p-12">
          <div>
            <h1 className="text-3xl md:text-5xl">إحنا مين؟</h1>
            <p className="mt-3 max-w-[56ch] text-lg">
              «أسافر فين؟» موقع مصري للي محتار يختار فندق على البحر الأحمر. بدل ما تلفّوا على كذا موقع، بتلاقوا المعلومات المهمة هنا، وبتعرفوا مين قالها.
            </p>
          </div>
          <Image src="/images/float.webp" alt="" width={800} height={581} className="mx-auto h-44 w-auto md:h-56" />
        </div>
        <div className="mt-10 grid gap-x-10 gap-y-7 md:grid-cols-3">
          {POINTS.map(({ title, text }) => (
            <section key={title}>
              <h2 className="text-xl">{title}</h2>
              <p className="mt-1">{text}</p>
            </section>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/hotels/" className={button.primary}>شوفوا الفنادق</Link>
          <Link href="/how-we-verify/" className={button.outline}>بنتأكد إزاي؟</Link>
        </div>
        {REPORTS_OPEN && <div className="mt-10"><ReportForm /></div>}
      </main>
    </>
  );
}
