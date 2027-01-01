'use client';

import { useState, type FormEvent } from 'react';
import { button } from '@/components/button';
import { supabase } from './client';
import { explain, type Step } from './session';

type SignInStep = Extract<Step, { name: 'password' | 'enroll' | 'code' }>;

const field = 'min-h-12 w-full rounded-field border border-edge bg-white px-4';

export function SignIn({ step, onDone }: { step: SignInStep; onDone: () => Promise<void> }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const db = supabase();
    if (!db || busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    const { error: problem } =
      step.name === 'password'
        ? await db.auth.signInWithPassword({ email: String(form.get('email')).trim(), password: String(form.get('password')) })
        : await db.auth.mfa.challengeAndVerify({ factorId: step.factorId, code: String(form.get('code')).replace(/\D/g, '') });
    if (problem) setError(explain(problem));
    else await onDone();
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-5 rounded-block bg-white p-6 md:p-8">
      {step.name === 'password' && (
        <>
          <h1 className="text-2xl">تسجيل الدخول</h1>
          <label className="flex flex-col gap-1.5 font-medium">
            الإيميل
            <input name="email" type="email" required autoComplete="username" dir="ltr" className={field} />
          </label>
          <label className="flex flex-col gap-1.5 font-medium">
            كلمة السر
            <input name="password" type="password" required autoComplete="current-password" dir="ltr" className={field} />
          </label>
        </>
      )}

      {step.name === 'enroll' && (
        <>
          <h1 className="text-2xl">فعّل التحقق بخطوتين</h1>
          <p>
            افتح تطبيق زي <bdi lang="en">Google Authenticator</bdi> على موبايلك، واختار إضافة حساب، وصوّر المربع ده.
            هتعمل الخطوة دي مرة واحدة بس.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- arrives as inline data */}
          <img src={step.qr} alt="كود الإضافة لتطبيق التحقق" width={200} height={200} className="mx-auto size-50" />
          <details>
            <summary className="min-h-11 cursor-pointer content-center underline">مش عارف تصوّره؟ اكتب الكود بإيدك</summary>
            <code dir="ltr" className="block select-all break-all rounded-field bg-soft p-3 text-center">{step.secret}</code>
          </details>
        </>
      )}
      {step.name === 'code' && <h1 className="text-2xl">اكتب كود التحقق</h1>}

      {step.name !== 'password' && (
        <label className="flex flex-col gap-1.5 font-medium">
          الكود اللي ظاهر في التطبيق (6 أرقام)
          <input
            name="code"
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]{6,7}"
            maxLength={7}
            dir="ltr"
            autoFocus
            className={`${field} text-center text-xl tracking-[0.3em]`}
          />
        </label>
      )}

      {error && <p role="alert" className="font-medium text-error">{error}</p>}
      <button type="submit" disabled={busy} className={`${button.primary} cursor-pointer disabled:cursor-wait disabled:opacity-70`}>
        {busy ? 'ثواني…' : step.name === 'password' ? 'دخول' : 'تأكيد'}
      </button>
    </form>
  );
}
