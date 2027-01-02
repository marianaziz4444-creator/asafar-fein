'use client';

import { ArrowRight, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import type { City } from '@/domain/hotel';
import { CITY_NAMES } from '@/lib/text';
import { supabase } from './client';
import { explain, notInstalled } from './session';

interface Row {
  id: string;
  title: string;
  publication: VideoPublication;
  city: City | null;
  hotels: { name: string; publication: string } | null;
}

export type VideoPublication = 'draft' | 'published' | 'archived';

export const VIDEO_STATUS: Record<VideoPublication, string> = { draft: 'مسودة', published: 'منشور', archived: 'في الأرشيف' };

export function VideoList() {
  const [rows, setRows] = useState<Row[]>();
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    void supabase()!.from('videos').select('id, title, publication, city, hotels(name, publication)').order('created_at', { ascending: false }).then((result) => {
      if (!live) return;
      if (result.error) setError(notInstalled(result.error) ? 'الفيديوهات هتشتغل بعد تحديث قاعدة البيانات.' : explain(result.error));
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
        <h1 className="text-3xl">الفيديوهات</h1>
        {rows && <a href="#/video/new" className={button.primary}><Plus aria-hidden size={20} />ضيف فيديو</a>}
      </div>
      {error && <p role="alert" className="mt-4">{error}</p>}
      {!rows && !error && <p role="status" className="mt-4">ثواني…</p>}
      {rows?.length === 0 && <p className="mt-6 rounded-card bg-white p-5">مفيش فيديوهات لسه.</p>}
      <ul className="mt-6 flex flex-col gap-3">
        {rows?.map(({ id, title, publication, city, hotels }) => (
          <li key={id} className="rounded-card bg-white px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <a href={`#/video/${id}`} className="inline-flex min-h-11 items-center font-semibold underline">{title}</a>
              <span>{VIDEO_STATUS[publication]}</span>
            </div>
            <p className="text-[15px] text-muted">
              {hotels ? hotels.name : city && CITY_NAMES[city]}
              {publication === 'published' && hotels && hotels.publication !== 'published' && '، مستني الفندق يتنشر'}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
