'use client';

import { ArrowRight, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { CATEGORIES } from '@/domain/places';
import { oldestAccepted } from '@/domain/visibility';
import { CITY_NAMES } from '@/lib/text';
import { ACTIVITY_STATUS, type ActivityRow, type ActivityStatus } from './activity-form';
import { supabase } from './client';
import { explain, notInstalled } from './session';

interface Row extends Pick<ActivityRow, 'name' | 'category' | 'city' | 'checked_on'> {
  id: string;
  status: ActivityStatus;
  hotel_activities: { count: number }[];
}

export function ActivityList() {
  const [rows, setRows] = useState<Row[]>();
  const [error, setError] = useState('');
  const oldest = oldestAccepted(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    let live = true;
    void supabase()!.from('activities').select('id, name, category, city, checked_on, status, hotel_activities(count)').order('city').order('name').then((result) => {
      if (!live) return;
      if (result.error) setError(notInstalled(result.error) ? 'الأماكن القريبة هتشتغل بعد تحديث قاعدة البيانات.' : explain(result.error));
      else setRows(result.data as unknown as Row[]);
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <>
      <a href="#/" className="inline-flex min-h-11 items-center gap-2 underline">
        <ArrowRight aria-hidden size={18} />
        كل الفنادق
      </a>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">الأماكن القريبة</h1>
        {rows && <a href="#/activity/new" className={button.primary}><Plus aria-hidden size={20} />ضيف مكان</a>}
      </div>
      <p className="mt-1">أماكن وأنشطة بتظهر في صفحات الفنادق القريبة منها.</p>
      {error && <p role="alert" className="mt-4">{error}</p>}
      {!rows && !error && <p role="status" className="mt-4">ثواني…</p>}
      {rows?.length === 0 && <p className="mt-6 rounded-card bg-white p-5">مفيش أماكن لسه.</p>}
      <ul className="mt-6 flex flex-col gap-3">
        {rows?.map(({ id, name, category, city, checked_on, status, hotel_activities: [links] }) => (
          <li key={id} className="rounded-card bg-white px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <a href={`#/activity/${id}`} className="inline-flex min-h-11 items-center font-semibold underline">{name}</a>
              <span>{ACTIVITY_STATUS[status]}</span>
            </div>
            <p className="text-[15px] text-muted">{CATEGORIES[category]}، {CITY_NAMES[city]}</p>
            {status === 'verified' && !links?.count && <p className="text-[15px] font-medium text-warning">مش ظاهر، لأنه مش مربوط بأي فندق.</p>}
            {status === 'verified' && checked_on && checked_on < oldest && <p className="text-[15px] font-medium text-warning">مش ظاهر، لأن مراجعته أقدم من 12 شهر.</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
