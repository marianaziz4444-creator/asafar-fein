'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { REPORT_KINDS, type ReportKind } from '@/domain/reports';
import { REPORTS_OPEN } from '@/lib/site';
import { formatDate } from '@/lib/text';
import { supabase } from './client';
import { explain, notInstalled } from './session';

interface Row {
  id: string;
  created_at: string;
  kind: ReportKind;
  note: string;
  email: string | null;
  status: 'open' | 'fixed' | 'dismissed';
  hotels: { id: string; name: string } | null;
}

const load = () =>
  supabase()!.from('reports').select('id, created_at, kind, note, email, status, hotels(id, name)').order('created_at', { ascending: false }).limit(300);

export function Reports() {
  const [rows, setRows] = useState<Row[]>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    let live = true;
    void load().then((result) => {
      if (!live) return;
      if (result.error) setError(notInstalled(result.error) ? 'البلاغات هتشتغل بعد تحديث قاعدة البيانات.' : explain(result.error));
      else setRows(result.data as unknown as Row[]);
    });
    return () => {
      live = false;
    };
  }, []);

  async function close(id: string, status: 'fixed' | 'dismissed') {
    setBusy(id);
    setError('');
    const closed = await supabase()!.rpc('close_report', { p_report: id, p_status: status });
    if (closed.error) setError(explain(closed.error));
    else setRows((all) => all?.map((row) => (row.id === id ? { ...row, status, email: null } : row)));
    setBusy('');
  }

  const open = rows?.filter((row) => row.status === 'open') ?? [];
  const closed = rows?.filter((row) => row.status !== 'open') ?? [];
  return (
    <>
      <a href="#/" className="inline-flex min-h-11 items-center gap-2 underline">
        <ArrowRight aria-hidden size={18} />
        كل الفنادق
      </a>
      <h1 className="text-3xl">البلاغات</h1>
      {!REPORTS_OPEN && <p className="mt-4 rounded-card bg-sky-tint p-5">الفورم لسه مقفول ومش ظاهر للزوار. هنفتحه بعد رد متخصص حماية البيانات.</p>}
      {error && <p role="alert" className="mt-4">{error}</p>}
      {!rows && !error && <p role="status" className="mt-4">ثواني…</p>}
      {rows && open.length === 0 && <p className="mt-6 rounded-card bg-white p-5">مفيش بلاغات مفتوحة.</p>}
      <ul className="mt-6 flex flex-col gap-4">
        {open.map((row) => (
          <li key={row.id} className="rounded-card bg-white p-5">
            <Report row={row} />
            {row.email && (
              <p className="mt-2 wrap-break-word">
                عايز رد على: <a href={`mailto:${row.email}`} dir="ltr" className="inline-flex min-h-11 items-center underline">{row.email}</a>
                <span className="block text-[15px] text-muted">الإيميل بيتمسح لما تقفل البلاغ، فابعت الرد الأول.</span>
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" disabled={busy === row.id} onClick={() => close(row.id, 'fixed')} className={`${button.primary} cursor-pointer disabled:opacity-70`}>اتصلّحت</button>
              <button type="button" disabled={busy === row.id} onClick={() => close(row.id, 'dismissed')} className={`${button.outline} cursor-pointer disabled:opacity-70`}>مش محتاجة تعديل</button>
            </div>
          </li>
        ))}
      </ul>
      {closed.length > 0 && (
        <details className="mt-6">
          <summary className="flex min-h-11 cursor-pointer items-center font-medium">اتقفلت ({closed.length})</summary>
          <p className="text-[15px] text-muted">بتتمسح بعد 90 يوم من قفلها.</p>
          <ul className="mt-3 flex flex-col gap-3">
            {closed.map((row) => (
              <li key={row.id} className="rounded-card bg-white px-5 py-4">
                <Report row={row} />
                <p className="mt-1 text-[15px]">{row.status === 'fixed' ? 'اتصلّحت' : 'مش محتاجة تعديل'}</p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

function Report({ row }: { row: Row }) {
  return (
    <>
      <p className="text-[15px] text-muted">{REPORT_KINDS[row.kind]}، {formatDate(row.created_at.slice(0, 10))}</p>
      {row.hotels && <a href={`#/hotel/${row.hotels.id}`} className="inline-flex min-h-11 items-center font-semibold underline">{row.hotels.name}</a>}
      <p className="wrap-break-word whitespace-pre-line">{row.note}</p>
    </>
  );
}
