'use client';

import { useEffect, useState } from 'react';
import type { Hotel } from '@/domain/hotel';
import { CITY_NAMES } from '@/lib/text';
import { supabase } from './client';
import { explain } from './session';

interface Row extends Pick<Hotel, 'city' | 'area' | 'name' | 'verification' | 'publication'> {
  id: string;
}

const TARGET_PER_CITY = 10;

const PUBLICATION: Record<Hotel['publication'], string> = {
  draft: 'مسودة',
  in_review: 'مستني مراجعة',
  published: 'منشور',
  needs_update: 'محتاج تحديث',
  suspended: 'موقوف',
  archived: 'في الأرشيف',
};
const VERIFICATION: Record<Hotel['verification'], string> = {
  pending: 'لسه ما اتأكدناش منه',
  verified: 'اتأكدنا منه',
  rejected: 'مرفوض',
};

export function HotelList() {
  const [rows, setRows] = useState<Row[]>();
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    void supabase()
      ?.from('hotels')
      .select('id, name, city, area, verification, publication')
      .order('updated_at', { ascending: false })
      .then((result) => {
        if (!live) return;
        if (result.error) setError(explain(result.error));
        else setRows(result.data as Row[]);
      });
    return () => {
      live = false;
    };
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">ثواني، بنجيب الفنادق…</p>;

  return (
    <>
      <h1 className="text-3xl">الفنادق</h1>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        {(['hurghada', 'sharm'] as const).map((city) => (
          <div key={city} className="rounded-card bg-white p-5">
            <dt className="text-muted">منشور في {CITY_NAMES[city]}</dt>
            <dd className="text-2xl font-bold">
              {rows.filter((h) => h.city === city && h.publication === 'published').length} من {TARGET_PER_CITY}
            </dd>
          </div>
        ))}
      </dl>
      {rows.length === 0 ? (
        <p className="mt-6 rounded-card bg-white p-5">مفيش فنادق لسه.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-card bg-white px-5">
          {rows.map((hotel) => (
            <li key={hotel.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4">
              <span>
                <strong className="font-semibold">{hotel.name}</strong>
                <span className="block text-[15px] text-muted">
                  {[hotel.area, CITY_NAMES[hotel.city]].filter(Boolean).join('، ')}
                </span>
              </span>
              <span className="text-[15px]">{PUBLICATION[hotel.publication]}، {VERIFICATION[hotel.verification]}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
