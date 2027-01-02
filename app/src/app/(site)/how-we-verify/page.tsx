import { Camera, FileCheck, ListChecks, MessageSquareText } from 'lucide-react';
import Link from 'next/link';
import { button } from '@/components/button';
import { FactValue } from '@/components/FactValue';
import { Header } from '@/components/Header';
import type { FactState } from '@/domain/hotel';
import { CONFIRMATION_MONTHS } from '@/domain/visibility';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'بنتأكد إزاي؟',
  description: 'بنراجع إيه قبل ما ننزّل أي فندق، وإيه اللي ما بنضمنوش، ومعنى كل علامة في الموقع.',
  path: '/how-we-verify/',
});

const CHECKS = [
  { Icon: FileCheck, title: 'الفندق متسجل رسمي', text: 'بندوّر عليه في دليل وزارة السياحة والآثار، أو بنشوف ترخيصه، أو بناخد تأكيد من الوزارة.' },
  { Icon: MessageSquareText, title: 'وشغّال دلوقتي', text: `لازم يكون معانا تأكيد من آخر ${CONFIRMATION_MONTHS} شهر: رد مكتوب من الفندق، أو ترخيص ساري، أو رد من الوزارة.` },
  { Icon: ListChecks, title: 'كل معلومة ليها مصدر', text: 'ما بنكتبش «فيه» أو «مفيش» غير لما نعرف المعلومة جت منين وإمتى. المصادر مكتوبة في صفحة كل فندق.' },
  { Icon: Camera, title: 'الصور للفندق نفسه', text: 'بننزّل الصورة لما يبقى معانا إذن باستخدامها. ولو مفيش، بنكتب إن الصور جاية قريب.' },
];

const STATES: { state: FactState; text: string }[] = [
  { state: 'yes', text: 'اتأكدنا إنها موجودة، ومعانا المصدر.' },
  { state: 'no', text: 'اتأكدنا إنها مش موجودة، ومعانا المصدر.' },
  { state: 'unverified', text: 'سمعنا عنها، بس لسه ما عندناش مصدر كفاية.' },
  { state: 'unknown', text: 'ما عندناش معلومة. ده مش معناه إنها مش موجودة، فاسألوا الفندق.' },
  { state: 'na', text: 'السؤال نفسه ما ينفعش على الفندق ده.' },
];

const NOT_CHECKED = [
  'مستوى الفندق، أو نضافته، أو خدمته.',
  'الأسعار، أو لو فيه أوض فاضية. دول بتشوفوهم على موقع الفندق.',
  'إن كل حاجة شغالة يوم سفركم. لو فيه حاجة مهمة ليكم، اسألوا الفندق قبل ما تحجزوا.',
];

export default function HowWeVerifyPage() {
  return (
    <>
      <Header current="verify" />
      <main id="main" className="wrap">
        <h1 className="mt-4 text-3xl md:text-5xl">بنتأكد من الفندق إزاي؟</h1>
        <p className="mt-2 max-w-[62ch] text-lg">مفيش فندق بينزل هنا غير لما يعدّي المراجعة دي. ولو معلومة ناقصة، بنقولكم إنها ناقصة.</p>

        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {CHECKS.map(({ Icon, title, text }) => (
            <li key={title} className="flex gap-4 rounded-card bg-sky-tint p-5">
              <Icon aria-hidden size={32} strokeWidth={1.8} className="mt-1 shrink-0 text-sky-icon" />
              <div>
                <h2 className="text-xl">{title}</h2>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>

        <section className="mt-12" aria-labelledby="states">
          <h2 id="states" className="text-2xl md:text-[28px]">معنى كل علامة</h2>
          <dl className="mt-2">
            {STATES.map(({ state, text }) => (
              <div key={state} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[200px_1fr]">
                <dt><FactValue fact={{ state }} /></dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
          <section aria-labelledby="not-checked">
            <h2 id="not-checked" className="text-2xl md:text-[28px]">إيه اللي ما بنضمنوش؟</h2>
            <ul className="mt-2 flex list-disc flex-col gap-1 ps-5">
              {NOT_CHECKED.map((text) => <li key={text}>{text}</li>)}
            </ul>
          </section>
          <section aria-labelledby="changes">
            <h2 id="changes" className="text-2xl md:text-[28px]">ولو حاجة اتغيّرت؟</h2>
            <p className="mt-2">لو تأكيد الفندق عدّى عليه {CONFIRMATION_MONTHS} شهر من غير تجديد، الفندق بيتشال من الموقع لحد ما نتأكد تاني.</p>
            <p className="mt-2">
              لقيتوا معلومة غلط؟ ابعتولنا على <a className="underline" href="https://www.facebook.com/asafr.fyn">صفحتنا على فيسبوك</a>.
            </p>
          </section>
        </div>

        <Link href="/hotels/" className={`${button.primary} mt-10`}>شوفوا الفنادق</Link>
      </main>
    </>
  );
}
