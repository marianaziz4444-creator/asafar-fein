'use client';

import { useEffect, useState } from 'react';
import { formatDate } from '@/lib/text';
import { supabase } from './client';

const LATE = 9 * 24 * 60 * 60 * 1000;

/** Says when the weekly copy last finished, and warns when it is late. */
export function BackupStatus() {
  const [text, setText] = useState<{ late: boolean; on?: string }>();

  useEffect(() => {
    let live = true;
    void supabase()!.rpc('backup_status').then(({ data, error }) => {
      if (!live || error) return;
      const at = (data as { lastAt: string | null }).lastAt;
      setText({ on: at?.slice(0, 10), late: !at || Date.now() - Date.parse(at) > LATE });
    });
    return () => {
      live = false;
    };
  }, []);

  if (!text) return null;
  return (
    <p className={`mt-4 rounded-card bg-white p-5 ${text.late ? 'font-medium text-warning' : ''}`}>
      {text.on ? `آخر نسخة احتياطية: ${formatDate(text.on)}.` : 'لسه مفيش نسخة احتياطية من البيانات.'}
      {text.on && text.late && ' اتأخرت عن معادها الأسبوعي.'}
    </p>
  );
}
