'use client';

import { Flag } from 'lucide-react';
import { useId, useState } from 'react';
import { button } from '@/components/button';
import { checkReport, NOTE_LIMIT, REPORT_KINDS, type ReportErrors } from '@/domain/reports';
import { PUBLISHABLE_KEY, SUPABASE_URL } from '@/lib/supabase-config';

const control = 'w-full rounded-field border border-edge bg-white px-4 aria-invalid:border-2 aria-invalid:border-error';

const REFUSALS: Record<string, string> = {
  'reports closed': 'البلاغات مقفولة دلوقتي.',
  'unknown hotel': 'الفندق ده مبقاش معروض على الموقع، فمش محتاجين البلاغ. شكرًا ليكم.',
  'too many reports': 'وصلنا بلاغات كتير النهارده. جرّبوا تاني بكرة.',
};

/** Returns what went wrong, or nothing when the report arrived. */
async function send(report: { p_kind: string; p_hotel: string; p_note: string; p_email: string }): Promise<string | undefined> {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/send_report`, {
      method: 'POST',
      headers: { apikey: PUBLISHABLE_KEY, 'content-type': 'application/json' },
      body: JSON.stringify(report),
      referrerPolicy: 'no-referrer',
    });
    if (response.ok) return undefined;
    const { message } = (await response.json()) as { message?: string };
    return REFUSALS[message ?? ''] ?? 'البلاغ ما اتبعتش بسبب مشكلة عندنا. كلامكم لسه مكتوب، جرّبوا تاني بعد شوية.';
  } catch {
    return 'البلاغ ما اتبعتش. اتأكدوا من النت وجرّبوا تاني، كلامكم لسه مكتوب.';
  }
}

export function ReportForm({ hotel = '' }: { hotel?: string }) {
  const id = useId();
  const [kind, setKind] = useState('');
  const [note, setNote] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<ReportErrors>({});
  const [problem, setProblem] = useState('');
  const [state, setState] = useState<'writing' | 'sending' | 'sent'>('writing');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const found = checkReport({ kind, note, email });
    setErrors(found);
    setProblem('');
    const first = (['kind', 'note', 'email'] as const).find((name) => found[name]);
    if (first) return form.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
    setState('sending');
    const refused = await send({ p_kind: kind, p_hotel: hotel, p_note: note, p_email: email });
    setProblem(refused ?? '');
    setState(refused ? 'writing' : 'sent');
  }

  const described = (name: keyof ReportErrors, hint?: boolean) => ({
    id: `${id}-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': [hint && `${id}-${name}-hint`, errors[name] && `${id}-${name}-error`].filter(Boolean).join(' ') || undefined,
  });
  const error = (name: keyof ReportErrors) => errors[name] && <p id={`${id}-${name}-error`} className="font-medium text-error">{errors[name]}</p>;

  return (
    <details className="rounded-card bg-soft px-5 py-2">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
        <Flag aria-hidden size={20} />
        لقيتوا حاجة غلط؟ بلّغونا
      </summary>
      {state === 'sent' ? (
        <p role="status" className="pb-3">وصلنا البلاغ، شكرًا ليكم. هنراجعه، ولو فيه غلطة هنصلّحها.</p>
      ) : (
        <form noValidate onSubmit={submit} className="flex max-w-xl flex-col gap-5 pt-2 pb-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-kind`} className="font-medium">إيه المشكلة؟</label>
            <select {...described('kind')} value={kind} onChange={(e) => setKind(e.target.value)} className={`${control} min-h-12`}>
              <option value="">اختاروا</option>
              {Object.entries(REPORT_KINDS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            {error('kind')}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-note`} className="font-medium">اكتبوا التفاصيل</label>
            <textarea {...described('note', true)} rows={4} maxLength={NOTE_LIMIT} value={note} onChange={(e) => setNote(e.target.value)} className={`${control} py-3`} />
            <p id={`${id}-note-hint`} className="text-[15px] text-muted">ما تكتبوش اسمكم ولا رقم تليفونكم.</p>
            {error('note')}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-email`} className="font-medium">الإيميل (مش لازم)</label>
            <input {...described('email', true)} type="email" autoComplete="email" dir="ltr" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} className={`${control} min-h-12`} />
            <p id={`${id}-email-hint`} className="text-[15px] text-muted">بس لو عايزين نرد عليكم. بنمسحه أول ما نقفل البلاغ، أو بعد 6 شهور بالكتير.</p>
            {error('email')}
          </div>
          {problem && <p role="alert" className="font-medium text-error">{problem}</p>}
          <button type="submit" disabled={state === 'sending'} className={`${button.primary} cursor-pointer self-start disabled:opacity-70`}>
            {state === 'sending' ? 'ثواني…' : 'ابعتوا البلاغ'}
          </button>
        </form>
      )}
    </details>
  );
}
