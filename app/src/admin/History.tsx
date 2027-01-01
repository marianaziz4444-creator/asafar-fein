'use client';

import { useState } from 'react';
import { supabase } from './client';
import { toEntries, type Entry, type LogRow } from './change-log';
import { explain } from './session';

const LIMIT = 200;
const when = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' });

export function History({ hotel }: { hotel: string }) {
  const [entries, setEntries] = useState<Entry[]>();
  const [error, setError] = useState('');

  async function open(isOpen: boolean) {
    if (!isOpen || entries) return;
    const { data, error: problem } = await supabase()!
      .from('change_log')
      .select('id, at, table_name, action, reason, before, after')
      .eq('hotel_id', hotel)
      .order('id', { ascending: false })
      .limit(LIMIT);
    if (problem) setError(explain(problem));
    else setEntries(toEntries(data as LogRow[]));
  }

  return (
    <details onToggle={(e) => void open(e.currentTarget.open)} className="rounded-block bg-white p-5 md:p-7">
      <summary className="flex min-h-11 cursor-pointer items-center text-xl font-bold">سجل التغييرات</summary>
      {error && <p role="alert">{error}</p>}
      {!entries && !error && <p role="status">ثواني…</p>}
      <ol className="mt-3 divide-y divide-line">
        {entries?.map((entry) => (
          <li key={entry.at} className="py-3">
            <time dateTime={entry.at} className="text-[15px] text-muted">{when.format(new Date(entry.at))}</time>
            {entry.lines.map((line) => <p key={line}>{line}</p>)}
            {entry.reason && <p>السبب: {entry.reason}</p>}
          </li>
        ))}
      </ol>
    </details>
  );
}
