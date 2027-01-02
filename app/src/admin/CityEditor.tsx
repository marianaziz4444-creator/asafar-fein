'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { CityIntro } from '@/components/CityIntro';
import type { City } from '@/domain/hotel';
import { CITY_NAMES } from '@/lib/text';
import { supabase } from './client';
import { Field, Section } from './fields';
import { explain, notInstalled, type Role } from './session';

interface Row {
  intro: string;
  source: string | null;
  checked_on: string | null;
  publication: 'draft' | 'published';
  updated_at: string;
}

const COLUMNS = 'intro, source, checked_on, publication, updated_at';
/** The database asks for the same length. */
const SHORTEST = 40;
const LEAVE = 'فيه تعديلات لسه ما اتحفظتش. تخرج من غير ما تحفظها؟';

const toForm = (row: Row) => ({ intro: row.intro, source: row.source ?? '', checkedOn: row.checked_on ?? '' });

export function CityEditor({ city, role }: { city: City; role: Role }) {
  const [row, setRow] = useState<Row>();
  const [form, setForm] = useState({ intro: '', source: '', checkedOn: '' });
  const [message, setMessage] = useState<{ text: string; bad: boolean }>();
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const dirty = !!row && JSON.stringify(form) !== JSON.stringify(toForm(row));

  useEffect(() => {
    let live = true;
    void supabase()!.from('destinations').select(COLUMNS).eq('key', city).single<Row>().then(({ data, error }) => {
      if (!live) return;
      if (error) return setMessage({ text: notInstalled(error) ? 'الصفحة دي هتشتغل بعد تحديث قاعدة البيانات.' : explain(error), bad: true });
      setRow(data);
      setForm(toForm(data));
    });
    return () => {
      live = false;
    };
  }, [city]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const missing = form.intro.trim().length < SHORTEST || !form.source.trim() || !form.checkedOn || form.checkedOn > today;

  async function save(publication: Row['publication']) {
    if (!row || busy) return;
    if (publication === 'published' && missing) {
      return setMessage({ text: `عشان تنزل: ${SHORTEST} حرف على الأقل، ومصدر، وتاريخ مش بعد النهارده.`, bad: true });
    }
    if (form.checkedOn > today) return setMessage({ text: 'التاريخ ده لسه ما جاش.', bad: true });
    setBusy(true);
    setMessage(undefined);
    const { data, error } = await supabase()!
      .from('destinations')
      .update({ intro: form.intro.trim(), source: form.source.trim() || null, checked_on: form.checkedOn || null, publication })
      .eq('key', city)
      // Stops one window from overwriting what another one saved.
      .eq('updated_at', row.updated_at)
      .select(COLUMNS)
      .maybeSingle<Row>();
    setBusy(false);
    if (error) return setMessage({ text: explain(error), bad: true });
    if (!data) return setMessage({ text: 'المقدمة دي اتغيّرت من مكان تاني. انسخ كلامك وافتحها من جديد.', bad: true });
    const wasPublic = row.publication === 'published';
    setRow(data);
    setForm(toForm(data));
    const text = publication === 'published' ? 'اتحفظت، وهتظهر على الموقع خلال دقايق.' : wasPublic ? 'اتشالت، وهتختفي من الموقع خلال دقايق.' : 'اتحفظت كمسودة.';
    setMessage({ text, bad: false });
  }

  const set = (key: keyof typeof form) => (value: string) => setForm((old) => ({ ...old, [key]: value }));
  const published = row?.publication === 'published';

  return (
    <>
      <a
        href="#/"
        onClick={(event) => {
          if (dirty && !window.confirm(LEAVE)) event.preventDefault();
        }}
        className="inline-flex min-h-11 items-center gap-2 underline"
      >
        <ArrowRight aria-hidden size={18} />
        كل الفنادق
      </a>
      <h1 className="mb-4 text-3xl">مقدمة صفحة {CITY_NAMES[city]}</h1>
      {!row && !message && <p role="status">ثواني…</p>}
      {row && (
        <fieldset disabled={busy || role !== 'owner'} className="flex min-w-0 flex-col gap-6">
          <Section title="الكلام" intro={published ? 'ظاهرة على الموقع دلوقتي.' : 'مسودة، مش ظاهرة للزوار.'}>
            <div className="md:col-span-2">
              <Field label="المقدمة" value={form.intro} onChange={set('intro')} rows={6} maxLength={1500} hint="بكلامك إنت، ومن معلومات متأكد منها. ما تنسخش من موقع تاني." />
            </div>
            <Field label="المصدر" value={form.source} onChange={set('source')} maxLength={300} hint="بيظهر للزوار. مثال: زيارة من فريقنا، أو اسم الموقع الرسمي." />
            <Field label="تاريخ المراجعة" type="date" max={today} value={form.checkedOn} onChange={set('checkedOn')} />
          </Section>
          {!missing && (
            <Section title="هتظهر كده">
              <div className="md:col-span-2"><CityIntro intro={form} /></div>
            </Section>
          )}
          {role === 'owner' ? (
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => save('published')} className={`${button.primary} cursor-pointer disabled:opacity-70`}>
                {published ? 'احفظ التعديل على الموقع' : 'انشر المقدمة'}
              </button>
              <button type="button" onClick={() => save('draft')} className={`${button.outline} cursor-pointer disabled:opacity-70`}>
                {published ? 'شيلها من الموقع' : 'احفظها كمسودة'}
              </button>
            </div>
          ) : (
            <p>المالك بس اللي يقدر يعدّل المقدمة.</p>
          )}
        </fieldset>
      )}
      {message && (
        <p role={message.bad ? 'alert' : 'status'} className={`mt-4 font-medium ${message.bad ? 'text-error' : 'text-success'}`}>{message.text}</p>
      )}
    </>
  );
}
