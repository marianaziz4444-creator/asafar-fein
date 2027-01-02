'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { Term } from '@/lib/text';
import { supabase } from './client';
import { lines, sum, type Line, type Total } from './numbers';
import { explain, notInstalled } from './session';

const PERIODS = [{ days: 7, label: 'آخر 7 أيام' }, { days: 30, label: 'آخر 30 يوم' }, { days: 90, label: 'آخر 90 يوم' }];

function List({ title, note, items }: { title: string; note?: string; items: Line[] }) {
  return (
    <section className="rounded-block bg-white p-5">
      <h2 className="text-lg">{title}</h2>
      {note && <p className="text-[15px] text-muted">{note}</p>}
      {items.length === 0 ? (
        <p className="mt-2 text-muted">مفيش لسه.</p>
      ) : (
        <ol className="mt-2">
          {items.map(({ label, total }) => (
            <li key={label} className="flex justify-between gap-4 border-b border-line py-2 last:border-0">
              <span className="min-w-0 wrap-break-word"><Term>{label}</Term></span>
              <span className="font-semibold tabular-nums">{total.toLocaleString('en')}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function Numbers() {
  const [days, setDays] = useState(30);
  const [names, setNames] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState<{ days: number; totals: Total[] }>();
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    const db = supabase()!;
    void Promise.all([db.from('hotels').select('slug, name'), db.from('videos').select('url, title')]).then(([hotels, videos]) => {
      if (live) setNames(Object.fromEntries([...(hotels.data ?? []).map((h) => [h.slug, h.name]), ...(videos.data ?? []).map((v) => [v.url, v.title])]));
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    let live = true;
    void supabase()!.rpc('event_summary', { p_days: days }).then(({ data, error: problem }) => {
      if (!live) return;
      if (problem) setError(notInstalled(problem) ? 'الأرقام هتشتغل بعد تحديث قاعدة البيانات.' : explain(problem));
      else {
        setError('');
        setLoaded({ days, totals: data as Total[] });
      }
    });
    return () => {
      live = false;
    };
  }, [days]);

  const totals = loaded?.totals ?? [];
  const main = [
    { label: 'صفحات اتفتحت', total: sum(totals, 'page') },
    { label: 'دخول لمواقع الفنادق', total: sum(totals, 'official') },
    { label: 'فيديوهات اتشغّلت', total: sum(totals, 'video') },
    { label: 'مقارنات اتفتحت', total: sum(totals, 'compare') },
  ];

  return (
    <>
      <a href="#/" className="inline-flex min-h-11 items-center gap-2 underline">
        <ArrowRight aria-hidden size={18} />
        كل الفنادق
      </a>
      <h1 className="text-3xl">أرقام الموقع</h1>
      <p className="mt-1">الأرقام دي عدد مرات، مش عدد ناس، لأننا مش بنتتبع الزوار. اللي بيتعمل من لوحة التحكم مش محسوب.</p>
      <div role="group" aria-label="المدة" className="mt-4 flex flex-wrap gap-3">
        {PERIODS.map((period) => (
          <button key={period.days} type="button" aria-pressed={days === period.days} onClick={() => setDays(period.days)} className={button.toggle}>{period.label}</button>
        ))}
      </div>
      {error && <p role="alert" className="mt-5">{error}</p>}
      {!error && loaded?.days !== days && <p role="status" className="mt-5">ثواني…</p>}
      {!error && loaded?.days === days && (
        <>
          <dl className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {main.map(({ label, total }) => (
              <div key={label} className="rounded-card bg-white p-5">
                <dt className="text-[15px] text-muted">{label}</dt>
                <dd className="text-2xl font-bold">{total.toLocaleString('en')}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
            <List title="جم منين؟" items={lines(totals, 'source')} />
            <List title="الصفحات" items={lines(totals, 'page')} />
            <List title="أكتر فنادق اتفتحت" items={lines(totals, 'hotel', names)} />
            <List title="دخلوا على موقع الفندق" items={lines(totals, 'official', names)} />
            <List title="اتحطوا في المفضلة" items={lines(totals, 'favourite', names)} />
            <List title="اتحطوا في المقارنة" items={lines(totals, 'compare_add', names)} />
            <List title="الفيديوهات" items={lines(totals, 'video', names)} />
            <List title="بيختاروا على أساس إيه؟" note="الفلاتر اللي استخدموها." items={lines(totals, 'filter')} />
            <List title="دوّروا عليه وما لقوهوش" note="ممكن تكون دي الفنادق اللي تضيفها بعد كده. بتتمسح بعد 90 يوم." items={lines(totals, 'search_empty')} />
          </div>
        </>
      )}
    </>
  );
}
