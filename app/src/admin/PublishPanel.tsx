'use client';

import { useState } from 'react';
import { button } from '@/components/button';
import type { Hotel } from '@/domain/hotel';
import { supabase } from './client';
import { Field } from './fields';
import type { HotelRow } from './form';
import { LiveStatus } from './LiveStatus';
import { explain, notReady, type Role } from './session';

type Status = Hotel['publication'];

interface Props {
  hotel: HotelRow;
  problems: string[];
  dirty: boolean;
  role: Role;
  onChanged: () => Promise<void>;
}

/** What only a person can confirm. The database keeps these in the change log. */
const CHECKS = [
  { id: 'copy_reviewed', label: 'قريت الوصف والمعلومات كلها، ومفيهاش غلط.' },
  { id: 'preview_checked', label: 'شوفت الصفحة من زرار "شوفه قبل ما ينزل".' },
  { id: 'link_tested', label: 'فتحت لينك الموقع الرسمي، وطلع موقع الفندق نفسه.' },
];

export function PublishPanel({ hotel, problems, dirty, role, onChanged }: Props) {
  const [checked, setChecked] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const status = hotel.publication;
  const checks = CHECKS.filter((c) => c.id !== 'link_tested' || hotel.official_url);
  const evidenceOld = problems.some((p) => ['official_record', 'confirmation', 'confirmation_old', 'not_verified', 'future_date'].includes(p));

  async function change(to: Status) {
    const db = supabase();
    if (!db) return;
    setBusy(true);
    setError('');
    const { error: problem } = await db.rpc('set_hotel_publication', {
      p_hotel: hotel.id,
      p_status: to,
      p_checks: to === 'published' ? checked : null,
      p_reason: reason,
    });
    if (problem) setError(notReady(problem) ? 'فيه شرط لسه ناقص. حدّث الصفحة وراجع القايمة.' : explain(problem));
    else await onChanged();
    setBusy(false);
  }

  const action = (label: string, to: Status, { main = false, blocked = false } = {}) => (
    <button
      type="button"
      onClick={() => change(to)}
      disabled={busy || dirty || blocked}
      className={`${main ? button.primary : button.outline} w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {label}
    </button>
  );

  return (
    <div className="mt-5 flex flex-col gap-4 border-t border-line pt-4">
      {(status === 'published' || status === 'suspended') && (
        <LiveStatus slug={hotel.slug} expected={status === 'published' && !evidenceOld} />
      )}
      {status === 'published' && evidenceOld && (
        <p className="font-medium text-warning">الفندق مستخبي عن الزوار لحد ما تجدد التأكيد.</p>
      )}

      {role === 'owner' && status !== 'published' && status !== 'archived' && (
        problems.length > 0 ? (
          <p className="text-[15px] text-muted">زرار النشر هيظهر هنا لما القايمة تكمل. الصور مش شرط.</p>
        ) : (
          <>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-semibold">راجعت كل ده؟</legend>
              {checks.map(({ id, label }) => (
                <label key={id} className="flex min-h-11 cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={checked.includes(id)}
                    onChange={(e) => setChecked(e.target.checked ? [...checked, id] : checked.filter((c) => c !== id))}
                    className="mt-1.5 size-5 shrink-0 accent-ink"
                  />
                  {label}
                </label>
              ))}
            </fieldset>
            {action('انشر الفندق', 'published', { main: true, blocked: checked.length < checks.length })}
          </>
        )
      )}

      {role === 'owner' && status === 'published' && (
        <>
          <Field label="ليه هتوقّفه؟" value={reason} onChange={setReason} maxLength={300} hint="بيتكتب في سجل التغييرات، ومش بيظهر للزوار." />
          {action('وقّف الفندق', 'suspended', { blocked: !reason.trim() })}
        </>
      )}
      {role === 'owner' && status !== 'published' && status !== 'archived' && action('انقله للأرشيف', 'archived')}
      {role === 'owner' && status === 'archived' && action('رجّعه مسودة', 'draft')}

      {role === 'editor' && (status === 'draft' || status === 'needs_update') && action('ابعته للمراجعة', 'in_review', { main: true })}
      {role === 'editor' && status === 'in_review' && action('رجّعه مسودة', 'draft')}

      {dirty && <p className="text-[15px] text-muted">احفظ التعديلات الأول.</p>}
      {error && <p role="alert" className="font-medium text-error">{error}</p>}
    </div>
  );
}
