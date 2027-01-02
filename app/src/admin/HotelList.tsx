'use client';

import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import type { Hotel } from '@/domain/hotel';
import { CITY_NAMES } from '@/lib/text';
import { BackupStatus } from './BackupStatus';
import { supabase } from './client';
import { PUBLICATION, VERIFICATION } from './labels';
import { RebuildCard } from './RebuildCard';
import { explain, type Role } from './session';

interface Row extends Pick<Hotel, 'city' | 'area' | 'name' | 'verification' | 'publication'> {
  id: string;
}

const TARGET_PER_CITY = 10;

export function HotelList({ role }: { role: Role }) {
  const [rows, setRows] = useState<Row[]>();
  const [openReports, setOpenReports] = useState(0);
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

  useEffect(() => {
    if (role !== 'owner') return;
    let live = true;
    void supabase()?.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'open').then(({ count }) => {
      if (live) setOpenReports(count ?? 0);
    });
    return () => {
      live = false;
    };
  }, [role]);

  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">ثواني، بنجيب الفنادق…</p>;

  const current = rows.filter((h) => h.publication !== 'archived');
  const archived = rows.filter((h) => h.publication === 'archived');
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">الفنادق</h1>
        <div className="flex flex-wrap gap-3">
          {role === 'owner' && <a href="#/reports" className={button.outline}>البلاغات{openReports > 0 && ` (${openReports})`}</a>}
          <a href="#/numbers" className={button.outline}>الأرقام</a>
          <a href="#/activities" className={button.outline}>الأماكن القريبة</a>
          <a href="#/videos" className={button.outline}>الفيديوهات</a>
          <a href="#/new" className={button.primary}>
            <Plus aria-hidden size={20} />
            ضيف فندق
          </a>
        </div>
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        {(['hurghada', 'sharm'] as const).map((city) => (
          <div key={city} className="rounded-card bg-white p-5">
            <dt className="text-muted">منشور في {CITY_NAMES[city]}</dt>
            <dd className="text-2xl font-bold">
              {rows.filter((h) => h.city === city && h.publication === 'published').length} من {TARGET_PER_CITY}
            </dd>
            <dd><a href={`#/city/${city}`} className="inline-flex min-h-11 items-center underline">مقدمة صفحة {CITY_NAMES[city]}</a></dd>
          </div>
        ))}
      </dl>
      {role === 'owner' && <RebuildCard />}
      {role === 'owner' && <BackupStatus />}
      {current.length === 0 ? (
        <p className="mt-6 rounded-card bg-white p-5">مفيش فنادق لسه.</p>
      ) : (
        <Rows rows={current} />
      )}
      {archived.length > 0 && (
        <details className="mt-6">
          <summary className="flex min-h-11 cursor-pointer items-center font-medium">في الأرشيف ({archived.length})</summary>
          <Rows rows={archived} />
        </details>
      )}
    </>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ul className="mt-6 divide-y divide-line rounded-card bg-white px-5">
      {rows.map((hotel) => (
        <li key={hotel.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4">
          <span>
            <a href={`#/hotel/${hotel.id}`} className="inline-flex min-h-11 items-center font-semibold underline">{hotel.name}</a>
            <span className="block text-[15px] text-muted">
              {[hotel.area, CITY_NAMES[hotel.city]].filter(Boolean).join('، ')}
            </span>
          </span>
          <span className="text-[15px]">{PUBLICATION[hotel.publication]}، {VERIFICATION[hotel.verification]}</span>
        </li>
      ))}
    </ul>
  );
}
