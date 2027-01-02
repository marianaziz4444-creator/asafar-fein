'use client';

import { useEffect, useId, useState } from 'react';
import type { City } from '@/domain/hotel';
import { distanceKm, formatDistance, isInCity, RADIUS_KM } from '@/domain/places';
import { ACTIVITY_STATUS, type ActivityStatus } from './activity-form';
import { supabase } from './client';
import { PUBLICATION } from './labels';
import { explain, notInstalled } from './session';

interface Option {
  id: string;
  name: string;
  note: string;
  km: number;
  on: boolean;
}

interface Props {
  /** The saved record this screen is about; the list shows the other side. */
  side: 'hotel' | 'activity';
  id: string;
  city: City;
  latitude: number | null;
  longitude: number | null;
  disabled?: boolean;
}

/** Ties hotels and places together, from either side. Each tick is saved at once. */
export function NearbyPicker({ side, id, city, latitude, longitude, disabled }: Props) {
  const group = useId();
  const [options, setOptions] = useState<Option[]>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [mine, other] = side === 'hotel' ? (['hotel_id', 'activity_id'] as const) : (['activity_id', 'hotel_id'] as const);
  const here = latitude != null && longitude != null && isInCity({ latitude, longitude }, city) ? { latitude, longitude } : undefined;

  useEffect(() => {
    if (latitude == null || longitude == null) return;
    let live = true;
    const db = supabase()!;
    const list = side === 'hotel'
      ? db.from('activities').select('id, name, status, latitude, longitude').in('status', ['draft', 'pending', 'verified'])
      : db.from('hotels').select('id, name, status:publication, latitude, longitude').neq('publication', 'archived');
    void Promise.all([list, db.from('hotel_activities').select('hotel_id, activity_id').eq(mine, id)]).then(([all, links]) => {
      if (!live) return;
      const problem = links.error ?? all.error;
      if (problem) return setError(notInstalled(problem) ? 'الجزء ده هيشتغل بعد تحديث قاعدة البيانات.' : explain(problem));
      const on = new Set(links.data?.map((link) => link[other] as string));
      const rows = (all.data ?? []) as { id: string; name: string; status: string; latitude: number | null; longitude: number | null }[];
      setOptions(
        rows
          .flatMap((row) => (row.latitude == null || row.longitude == null ? [] : [{
            id: row.id,
            name: row.name,
            note: side === 'hotel' ? ACTIVITY_STATUS[row.status as ActivityStatus] : PUBLICATION[row.status as keyof typeof PUBLICATION],
            km: distanceKm({ latitude, longitude }, { latitude: row.latitude, longitude: row.longitude }),
            on: on.has(row.id),
          }]))
          .filter((row) => row.km <= RADIUS_KM)
          .sort((a, b) => a.km - b.km),
      );
    });
    return () => {
      live = false;
    };
  }, [side, id, latitude, longitude, mine, other]);

  async function toggle(option: Option) {
    setBusy(option.id);
    setError('');
    const table = supabase()!.from('hotel_activities');
    const link = { [mine]: id, [other]: option.id };
    const show = (on: boolean) => setOptions((old) => old?.map((one) => (one.id === option.id ? { ...one, on } : one)));
    // The tick answers at once, and goes back if saving fails.
    show(!option.on);
    const { error: problem } = option.on ? await table.delete().match(link) : await table.insert(link);
    if (problem) {
      show(option.on);
      setError(explain(problem));
    }
    setBusy('');
  }

  if (!here) return <p className="md:col-span-2">حدد المكان على الخريطة صح واحفظ، وهيظهر هنا القريب منه.</p>;
  return (
    <div className="md:col-span-2">
      {error && <p role="alert" className="font-medium text-error">{error}</p>}
      {!options && !error && <p role="status">ثواني…</p>}
      {options?.length === 0 && <p>{side === 'hotel' ? 'مفيش أماكن' : 'مفيش فنادق'} متسجلة في حدود {RADIUS_KM} كم.</p>}
      <ul className="divide-y divide-line">
        {options?.map((option) => (
          <li key={option.id} className="flex items-center gap-3 py-2">
            <input
              id={`${group}-${option.id}`}
              type="checkbox"
              checked={option.on}
              disabled={disabled || !!busy}
              onChange={() => void toggle(option)}
              className="size-5 shrink-0 accent-action"
            />
            <label htmlFor={`${group}-${option.id}`} className="flex min-h-11 grow cursor-pointer flex-wrap items-center justify-between gap-x-4">
              <span className="font-medium">{option.name}</span>
              <span className="text-[15px] text-muted">{formatDistance(option.km)}، {option.note}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
