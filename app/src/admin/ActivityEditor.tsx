'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { PlaceCard } from '@/components/NearbyPlaces';
import { CATEGORIES } from '@/domain/places';
import { CITY_NAMES } from '@/lib/text';
import { ACTIVITY_STATUS, toActivityForm, toActivityRow, validateActivity, type ActivityErrors, type ActivityForm, type ActivityRow, type ActivityStatus } from './activity-form';
import { ActivityPhoto, NO_PHOTO, useActivityPhoto, type PhotoColumns } from './ActivityPhoto';
import { supabase } from './client';
import { Field, Section } from './fields';
import { NearbyPicker } from './NearbyPicker';
import { explain, notInstalled, type Role } from './session';

interface Saved extends ActivityRow, PhotoColumns {
  id: string;
  status: ActivityStatus;
  updated_at: string;
}

const METHODS = [
  { value: 'official', label: 'مصدر رسمي' },
  { value: 'operator_reply', label: 'المكان أو الشركة ردوا علينا' },
  { value: 'own_visit', label: 'زيارة مننا' },
];
const LEAVE = 'فيه تعديلات لسه ما اتحفظتش. تخرج من غير ما تحفظها؟';
const DONE: Record<ActivityStatus, string> = {
  draft: 'اتحفظ كمسودة.', pending: 'اتحفظ، ومستني مراجعة المالك.', verified: 'اتحفظ، وهيظهر في صفحات الفنادق المختارة خلال دقايق.',
  rejected: 'اترفض، ومش هيظهر على الموقع.', inactive: 'اتوقّف، ومش هيظهر على الموقع.',
};

export function ActivityEditor({ id, role }: { id?: string; role: Role }) {
  const [ready, setReady] = useState(!id);
  const [saved, setSaved] = useState<Saved>();
  const [form, setForm] = useState<ActivityForm>(() => toActivityForm());
  const [errors, setErrors] = useState<ActivityErrors>({});
  const [message, setMessage] = useState<{ text: string; bad: boolean }>();
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const dirty = JSON.stringify(form) !== JSON.stringify(toActivityForm(saved));
  const locked = role !== 'owner' && !!saved && !['draft', 'pending'].includes(saved.status);
  const photo = useActivityPhoto(saved?.photo_path);

  useEffect(() => {
    if (!id) return;
    let live = true;
    void supabase()!.from('activities').select('*').eq('id', id).maybeSingle<Saved>().then(({ data, error }) => {
      if (!live) return;
      if (error || !data) return setMessage({ text: error ? explain(error) : 'المكان ده مش موجود.', bad: true });
      setSaved(data);
      setForm(toActivityForm(data));
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [id]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  /** The time stops one window from overwriting what another one saved. */
  async function write(values: Partial<Saved>): Promise<Saved | undefined> {
    const table = supabase()!.from('activities');
    const { data, error } = await (saved
      ? table.update(values).eq('id', saved.id).eq('updated_at', saved.updated_at)
      : table.insert(values)
    ).select('*').maybeSingle<Saved>();
    if (data) {
      setSaved(data);
      return data;
    }
    const twice = error?.code === '23505';
    if (twice) setErrors({ name: 'فيه مكان بنفس الاسم في المدينة دي.' });
    setMessage({
      text: twice ? 'المكان ده متضاف قبل كده.'
        : !error ? 'المكان ده اتغيّر من حتة تانية. انسخ كلامك وافتحه من جديد.'
        : notInstalled(error) ? 'الأماكن القريبة هتشتغل بعد تحديث قاعدة البيانات.' : explain(error),
      bad: true,
    });
    return undefined;
  }

  async function save(status: ActivityStatus) {
    if (busy) return;
    const found = validateActivity(form, today, status === 'verified');
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setMessage({ text: 'فيه حاجات محتاجة تتصلّح فوق.', bad: true });
      requestAnimationFrame(() => document.querySelector<HTMLElement>('main [aria-invalid=true]')?.focus());
      return;
    }
    setBusy(true);
    setMessage(undefined);
    const data = await write({ ...toActivityRow(form), status });
    setBusy(false);
    if (!data) return;
    setForm(toActivityForm(data));
    // Without this, a reload would open an empty form again.
    if (!id) window.history.replaceState(null, '', `#/activity/${data.id}`);
    setMessage({ text: DONE[status], bad: false });
  }

  async function savePhoto(columns: PhotoColumns): Promise<boolean> {
    setMessage(undefined);
    return !!(await write(columns));
  }

  const field = (key: keyof ActivityForm) => ({
    value: form[key],
    onChange: (value: string) => {
      setForm((old) => ({ ...old, [key]: value }));
      setErrors((old) => ({ ...old, [key]: undefined }));
    },
    error: errors[key],
  });
  const small = `${button.outline} cursor-pointer disabled:opacity-70`;
  const status = saved?.status;

  return (
    <>
      <a
        href="#/activities"
        onClick={(event) => {
          if (dirty && !window.confirm(LEAVE)) event.preventDefault();
        }}
        className="inline-flex min-h-11 items-center gap-2 underline"
      >
        <ArrowRight aria-hidden size={18} />
        كل الأماكن
      </a>
      <h1 className="text-3xl">{saved?.name ?? 'مكان جديد'}</h1>
      {status && <p className="text-muted">{ACTIVITY_STATUS[status]}</p>}
      {!ready && !message && <p role="status" className="mt-4">ثواني…</p>}
      {ready && (
        <fieldset disabled={busy || locked} className="mt-4 flex min-w-0 flex-col gap-6">
          <Section title="المكان" intro="من غير أسعار ولا مواعيد، لأنها بتتغيّر.">
            <Field label="الاسم" maxLength={120} {...field('name')} />
            <Field label="النوع" options={Object.entries(CATEGORIES).map(([value, label]) => ({ value, label }))} {...field('category')} />
            <Field label="ده مكان ولا شركة؟" options={[{ value: 'place', label: 'مكان الناس بتزوره' }, { value: 'operator', label: 'شركة بتنظّم نشاط أو رحلة' }]} {...field('kind')} />
            <Field label={form.kind === 'operator' ? 'اسم الشركة' : 'الجهة المسؤولة (لو فيه)'} maxLength={120} {...field('operator')} />
            <div className="md:col-span-2">
              <Field label="الوصف" rows={3} maxLength={400} hint="بكلامك إنت وبالعامية، ومن معلومات متأكد منها." {...field('description')} />
            </div>
            <Field label="لينك الموقع الرسمي (لو فيه)" type="url" ltr maxLength={500} {...field('officialUrl')} />
          </Section>
          <Section title="فين؟">
            <Field label="المدينة" options={Object.entries(CITY_NAMES).map(([value, label]) => ({ value, label }))} {...field('city')} />
            <Field label="المنطقة" maxLength={80} {...field('area')} />
            <Field label="العنوان" maxLength={300} {...field('address')} />
            <Field label="مكانه على الخريطة" ltr hint="من خرايط جوجل: دوس كليك يمين على المكان وانسخ الرقمين. لو رحلة، حط نقطة البداية." {...field('coordinates')} />
            <div className="md:col-span-2">
              <Field label="لو رحلة: بتروح فين بعد نقطة البداية؟" rows={2} maxLength={300} hint="سيبها فاضية لو المكان ثابت." {...field('route')} />
            </div>
          </Section>
          <Section title="اتأكدت إزاي؟" intro="إن المكان موجود وشغال. لازم يكون من أقل من 12 شهر.">
            <Field label="الطريقة" options={METHODS} {...field('method')} />
            <Field label="المصدر" maxLength={300} hint="بيظهر للزوار، فمن غير أسماء أشخاص أو أرقام تليفونات." {...field('source')} />
            <Field label="راجعته يوم" type="date" max={today} {...field('checkedOn')} />
            <Field label="لينك المصدر (لو فيه)" type="url" ltr maxLength={500} {...field('sourceUrl')} />
          </Section>
          {saved ? (
            <>
              <ActivityPhoto key={saved.photo_path ?? 'none'} id={saved.id} photo={saved.photo_path ? saved : NO_PHOTO} file={photo} today={today} onSave={savePhoto} />
              <Section title="يظهر في صفحة أنهي فندق؟" intro="المسافة بتتحسب لوحدها من آخر مكان محفوظ. كل اختيار بيتحفظ لوحده.">
                <NearbyPicker side="activity" id={saved.id} city={saved.city} latitude={saved.latitude} longitude={saved.longitude} disabled={locked} />
              </Section>
            </>
          ) : (
            <p className="rounded-card bg-white p-5">احفظ المكان الأول، وبعدها تقدر تضيف صورته وتختار الفنادق.</p>
          )}
          <Section title="ملاحظات ليك" intro="ما بتظهرش للزوار.">
            <div className="md:col-span-2"><Field label="الملاحظات" rows={2} maxLength={3000} {...field('notes')} /></div>
          </Section>
          {form.name.trim() && form.category && (
            <Section title="هيظهر كده">
              <PlaceCard
                place={{
                  name: form.name, kind: form.kind as ActivityRow['kind'], category: form.category as ActivityRow['category'], description: form.description,
                  area: form.area || undefined, route: form.route || undefined, operator: form.operator || undefined, officialUrl: form.officialUrl || undefined,
                  source: form.source || '…', checkedOn: form.checkedOn || today,
                  photo: photo && saved?.photo_alt ? { src: photo, small: photo, alt: saved.photo_alt, credit: saved.photo_credit ?? undefined } : undefined,
                }}
              />
            </Section>
          )}
          {locked ? (
            <p>المكان ده مع المالك دلوقتي، فمش هينفع يتعدّل من حسابك.</p>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              {role === 'owner' && (
                <button type="button" onClick={() => save('verified')} className={`${button.primary} cursor-pointer disabled:opacity-70`}>
                  {status === 'verified' ? 'احفظ التعديل على الموقع' : 'أكّده وانشره'}
                </button>
              )}
              {status !== 'verified' && <button type="button" onClick={() => save('draft')} className={small}>احفظه كمسودة</button>}
              {role === 'editor' && <button type="button" onClick={() => save('pending')} className={small}>ابعته للمراجعة</button>}
              {role === 'owner' && status === 'verified' && <button type="button" onClick={() => save('inactive')} className={small}>وقّفه</button>}
              {role === 'owner' && (status === 'draft' || status === 'pending') && (
                <button type="button" onClick={() => save('rejected')} className="min-h-11 cursor-pointer px-2 underline">ارفضه</button>
              )}
            </div>
          )}
        </fieldset>
      )}
      {message && (
        <p role={message.bad ? 'alert' : 'status'} className={`mt-4 font-medium ${message.bad ? 'text-error' : 'text-success'}`}>{message.text}</p>
      )}
    </>
  );
}
