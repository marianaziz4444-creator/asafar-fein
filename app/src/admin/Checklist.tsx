'use client';

import { Check, Circle } from 'lucide-react';
import { useState } from 'react';
import { button } from '@/components/button';
import { supabase } from './client';
import type { HotelRow } from './form';
import { PUBLICATION, REQUIREMENTS, VERIFICATION } from './labels';
import { PublishPanel } from './PublishPanel';
import { explain, notReady, type Role } from './session';

interface Props {
  hotel?: HotelRow;
  /** Codes from the database for the last saved version. */
  problems: string[];
  dirty: boolean;
  role: Role;
  onChanged: () => Promise<void>;
}

export function Checklist({ hotel, problems, dirty, role, onChanged }: Props) {
  const [matched, setMatched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const evidenceReady = !problems.some((p) => ['official_record', 'confirmation', 'confirmation_old'].includes(p));

  async function verify() {
    const db = supabase();
    if (!db || !hotel) return;
    setBusy(true);
    setError('');
    const { error: problem } = await db.rpc('set_hotel_verification', {
      p_hotel: hotel.id,
      p_status: 'verified',
      p_identity_matched: matched,
      p_reason: '',
    });
    if (problem) setError(notReady(problem) ? 'الإثبات لسه ناقص. راجعه واحفظ تاني.' : explain(problem));
    else await onChanged();
    setBusy(false);
  }

  return (
    <section aria-labelledby="checklist" className="rounded-block bg-white p-5 md:p-7 lg:sticky lg:top-24">
      <h2 id="checklist" className="text-xl">قبل ما ينزل</h2>
      {!hotel ? (
        <p className="mt-2">احفظ الفندق الأول، وهنقولك ناقصه إيه.</p>
      ) : (
        <>
          <p className="mt-1 text-[15px] text-muted">
            {PUBLICATION[hotel.publication]}، {VERIFICATION[hotel.verification]}
          </p>
          {dirty && <p className="mt-2 text-[15px] font-medium text-warning">القايمة دي على آخر نسخة محفوظة.</p>}
          <ul className="mt-4 flex flex-col gap-3">
            {REQUIREMENTS.map(({ codes, label, missing }) => {
              const done = !codes.some((code) => problems.includes(code));
              return (
                <li key={label} className="flex items-start gap-2.5">
                  {done ? (
                    <Check aria-label="تمام" size={20} strokeWidth={2.5} className="mt-1 shrink-0 text-success" />
                  ) : (
                    <Circle aria-label="ناقص" size={20} className="mt-1 shrink-0 text-muted" />
                  )}
                  <span>
                    <span className="font-medium">{label}</span>
                    {!done && <span className="block text-[15px] text-muted">{missing}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          {role === 'owner' && hotel.verification !== 'verified' && evidenceReady && (
            <div className="mt-5 border-t border-line pt-4">
              <label className="flex min-h-11 cursor-pointer items-start gap-3">
                <input type="checkbox" checked={matched} onChange={(e) => setMatched(e.target.checked)} className="mt-1.5 size-5 shrink-0 accent-ink" />
                قارنت الاسم والمكان بالإثبات بنفسي، وهو نفس الفندق.
              </label>
              <button type="button" onClick={verify} disabled={!matched || dirty || busy} className={`${button.outline} mt-3 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}>
                أكّد الفندق
              </button>
              {dirty && <p className="mt-2 text-[15px] text-muted">احفظ التعديلات الأول.</p>}
            </div>
          )}
          {error && <p role="alert" className="mt-3 font-medium text-error">{error}</p>}
          <PublishPanel key={hotel.publication} hotel={hotel} problems={problems} dirty={dirty} role={role} onChanged={onChanged} />
        </>
      )}
    </section>
  );
}
