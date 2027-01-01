'use client';

import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { supabase } from './client';
import { Field } from './fields';
import { explain } from './session';

interface Status {
  connected: boolean;
  requestedAt?: string;
  failed?: boolean;
}

const askStatus = async () => {
  const { data, error } = await supabase()!.rpc('rebuild_status');
  if (error) throw error;
  return data as Status;
};

/** Connects the admin to Cloudflare, and says whether the last site update was accepted. */
export function RebuildCard() {
  const [status, setStatus] = useState<Status>();
  const [link, setLink] = useState('');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    askStatus().then(
      (next) => live && setStatus(next),
      (problem) => live && setError(explain(problem)),
    );
    return () => {
      live = false;
    };
  }, []);

  async function connect(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { error: problem } = await supabase()!.rpc('set_rebuild_link', { p_url: link.trim() });
      if (problem) throw problem;
      // Gives Cloudflare a moment to answer, so a wrong link shows right away.
      await new Promise((done) => setTimeout(done, 4000));
      setStatus(await askStatus());
      setLink('');
      setOpen(false);
    } catch (problem) {
      setError((problem as { code?: string }).code === '22023' ? 'ده مش لينك Deploy Hook من Cloudflare. انسخه كله وجرّب تاني.' : explain(problem));
    } finally {
      setBusy(false);
    }
  }

  const asking = status && (!status.connected || open);
  return (
    <section aria-labelledby="rebuild" className="mt-4 rounded-card bg-white p-5">
      <h2 id="rebuild" className="text-lg">تحديث الموقع</h2>
      {!status && !error && <p role="status">ثواني…</p>}
      {status?.connected && (
        <p role="status" className={`mt-1 ${status.failed ? 'font-medium text-error' : ''}`}>
          {status.failed
            ? 'Cloudflare رفض آخر تحديث. غالبًا اللينك اتمسح، فاعمل واحد جديد وحطه هنا.'
            : 'الموقع بيتحدّث لوحده بعد كل نشر أو إيقاف، ومرة كل يوم.'}
          {status.requestedAt && !status.failed && (
            <span className="block text-[15px] text-muted">
              آخر تحديث اتطلب {new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(status.requestedAt))}
            </span>
          )}
        </p>
      )}
      {status?.connected && !open && (
        <button type="button" onClick={() => setOpen(true)} className="min-h-11 cursor-pointer underline">غيّر اللينك</button>
      )}
      {asking && (
        <form onSubmit={connect} className="mt-2 flex flex-col items-start gap-4">
          {!status.connected && <p>الموقع لسه مش متوصل باللوحة، فالنشر مش هيظهر للزوار لوحده. محتاج لينك من Cloudflare مرة واحدة.</p>}
          <div className="w-full max-w-2xl">
            <Field label="لينك Deploy Hook" type="url" value={link} onChange={setLink} error={error} ltr maxLength={300} hint="من Cloudflare: المشروع، وبعدين Settings، وبعدين Builds، وبعدين Deploy Hooks. ده لينك سري، ما تبعتهوش لحد." />
          </div>
          <button type="submit" disabled={busy || !link.trim()} className={`${button.primary} cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}>
            {busy ? 'بنجرّبه…' : 'وصّل الموقع'}
          </button>
        </form>
      )}
      {error && !asking && <p role="alert" className="font-medium text-error">{error}</p>}
    </section>
  );
}
