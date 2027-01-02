'use client';

import { ArrowRight, Eye, PenLine } from 'lucide-react';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { HotelDetails } from '@/components/HotelDetails';
import { normalizeArabic } from '@/domain/arabic';
import type { City } from '@/domain/hotel';
import { isInCity } from '@/domain/places';
import { CITY_NAMES } from '@/lib/text';
import { Checklist } from './Checklist';
import { supabase } from './client';
import { FactFields } from './FactFields';
import { Field, Section } from './fields';
import { parseCoordinates, suggestSlug, toFactRows, toForm, toHotel, toPointRows, toRow, validate, type Errors, type FactRow, type HotelForm, type HotelRow, type PointRow } from './form';
import { History } from './History';
import { NearbyPicker } from './NearbyPicker';
import { Photos } from './Photos';
import { PointFields } from './PointFields';
import { explain, notInstalled, notReady, type Role } from './session';
import { usePhotos } from './use-photos';

const AREAS: Record<City, string[]> = {
  hurghada: ['سهل حشيش', 'مكادي باي', 'وسط الغردقة', 'الممشى السياحي', 'الدهار', 'السقالة', 'الأحياء'],
  sharm: ['نبق', 'خليج نعمة', 'شرم المية', 'خليج القرش', 'هضبة أم السيد', 'الهضبة'],
};
const OFFICIAL_METHODS = [
  { value: 'directory', label: 'دليل وزارة السياحة' },
  { value: 'licence', label: 'صورة الترخيص' },
  { value: 'ministry', label: 'رد من الوزارة' },
];
const CONFIRMATION_METHODS = [
  { value: 'hotel_letter', label: 'الفندق رد علينا كتابة' },
  { value: 'licence', label: 'ترخيص ساري' },
  { value: 'ministry', label: 'رد من الوزارة' },
];
const STARS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: n === 1 ? 'نجمة واحدة' : n === 2 ? 'نجمتين' : `${n} نجوم` }));

const SAVED = { text: 'اتحفظ.', bad: false };
/** Lets the screen that opens after creating a hotel say that it was saved. */
let justCreated = '';

const LEAVE = 'فيه تعديلات لسه ما اتحفظتش. تخرج من غير ما تحفظها؟';

interface Loaded {
  row?: HotelRow;
  problems: string[];
  others: { id: string; name: string; slug: string }[];
  /** False until the database update that adds pros and cons is applied. */
  hasPoints: boolean;
}

interface Parts {
  facts: FactRow[];
  points: PointRow[];
}

/** Asks for no rows, only whether the table is there. */
const NOBODY = '00000000-0000-0000-0000-000000000000';

async function load(id?: string): Promise<Loaded & Parts> {
  const db = supabase()!;
  const [others, points, hotel, facts, problems] = await Promise.all([
    db.from('hotels').select('id, name, slug'),
    db.from('hotel_points').select('kind, text, fact_key, visited_on').eq('hotel_id', id ?? NOBODY).order('position'),
    id ? db.from('hotels').select('*').eq('id', id).maybeSingle<HotelRow>() : undefined,
    id ? db.from('hotel_facts').select('key, state, detail, source, checked_on').eq('hotel_id', id) : undefined,
    id ? db.rpc('hotel_publish_problems', { p_hotel: id }) : undefined,
  ]);
  const hasPoints = !notInstalled(points.error);
  const error = others.error ?? (hasPoints ? points.error : null) ?? hotel?.error ?? facts?.error ?? problems?.error;
  if (error) throw error;
  return {
    row: hotel?.data ?? undefined,
    facts: (facts?.data ?? []) as FactRow[],
    points: (points.data ?? []) as PointRow[],
    hasPoints,
    problems: (problems?.data ?? []) as string[],
    others: (others.data ?? []).filter((h) => h.id !== id),
  };
}

export function HotelEditor({ id, role }: { id?: string; role: Role }) {
  const [loaded, setLoaded] = useState<Loaded>();
  const [form, setForm] = useState<HotelForm>(toForm);
  const [saved, setSaved] = useState(() => JSON.stringify(toForm()));
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ text: string; bad: boolean }>();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const photos = usePhotos(id);
  const dirty = JSON.stringify(form) !== saved;

  function show({ facts, points, ...rest }: Loaded & Parts) {
    const next = toForm(rest.row, facts, points);
    setLoaded(rest);
    setForm(next);
    setSaved(JSON.stringify(next));
  }

  useEffect(() => {
    let live = true;
    load(id).then(
      (data) => {
        if (!live) return;
        show(data);
        if (id && id === justCreated) setMessage(SAVED);
        justCreated = '';
      },
      (error) => live && setMessage({ text: explain(error), bad: true }),
    );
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

  const set = <K extends keyof HotelForm>(key: K) => (value: HotelForm[K]) =>
    setForm((old) => {
      const next = { ...old, [key]: value };
      // Keep suggesting the page address until someone types their own.
      if (key === 'otherNames' && !id && old.slug === suggestSlug(old.otherNames)) next.slug = suggestSlug(next.otherNames);
      return next;
    });

  function leave(event: React.MouseEvent) {
    if (dirty && !window.confirm(LEAVE)) event.preventDefault();
  }

  async function save() {
    const db = supabase();
    if (!db || busy) return;
    const found = validate(form, today);
    if (!found.slug && loaded?.others.some((h) => h.slug === form.slug.trim())) found.slug = 'فيه فندق تاني بنفس العنوان ده.';
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setMessage({ text: 'فيه حاجات محتاجة تتظبط قبل الحفظ.', bad: true });
      requestAnimationFrame(() => document.querySelector<HTMLElement>('main [aria-invalid], main fieldset[id^=fact-]:has([role=alert]) input, main fieldset[id^=point-]:has([role=alert]) input')?.focus());
      return;
    }
    setBusy(true);
    setMessage(undefined);
    try {
      const { data, error } = await db.rpc('save_hotel', {
        p_id: id ?? null,
        // Stops one window from overwriting what another one saved.
        p_seen: loaded?.row?.updated_at ?? null,
        p_hotel: toRow(form),
        p_facts: toFactRows(form),
        ...(loaded?.hasPoints && { p_points: toPointRows(form) }),
      });
      if (error) throw error;
      if (id) {
        show(await load(id));
        setMessage(SAVED);
      } else {
        justCreated = data as string;
        window.location.replace(`#/hotel/${justCreated}`);
      }
    } catch (error) {
      const { code, message: reason } = error as { code?: string; message?: string };
      const text =
        reason === 'changed elsewhere'
          ? 'الفندق ده اتغيّر من مكان تاني وإنت فاتحه. انسخ تعديلاتك وافتحه من جديد.'
          : notReady(error)
            ? 'الفندق منشور، والتعديل ده هينقّصه شرط من شروط النشر. كمّل الناقص، أو وقّف الفندق الأول.'
          : code === '23505'
            ? 'فيه فندق تاني بنفس العنوان في اللينك. غيّره وجرّب تاني.'
            : explain(error);
      setMessage({ text, bad: true });
    } finally {
      setBusy(false);
    }
  }

  const back = (
    <a href="#/" onClick={leave} className="inline-flex min-h-11 items-center gap-2 underline">
      <ArrowRight aria-hidden size={18} />
      كل الفنادق
    </a>
  );
  const note = message && (
    <p role={message.bad ? 'alert' : 'status'} className={`font-medium ${message.bad ? 'text-error' : 'text-success'}`}>{message.text}</p>
  );

  if (!loaded) return <>{back}{note ?? <p role="status">ثواني، بنفتح الفندق…</p>}</>;
  if (id && !loaded.row) return <>{back}<p role="alert">الفندق ده مش موجود.</p></>;

  const locked = role === 'editor' && !!loaded.row && !['draft', 'needs_update'].includes(loaded.row.publication);
  const wanted = normalizeArabic(form.name);
  const spot = parseCoordinates(form.coordinates);
  const farAway = spot && form.city && !isInCity(spot, form.city) ? CITY_NAMES[form.city] : undefined;
  const twin = wanted && loaded.others.find((h) => normalizeArabic(h.name) === wanted);

  return (
    <>
      {back}
      <div className="sticky top-0 z-10 mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-soft py-2">
        <h1 className="text-2xl md:text-3xl">{loaded.row?.name ?? 'فندق جديد'}</h1>
        <div className="flex flex-wrap items-center gap-3">
          {note}
          <button type="button" onClick={() => setPreview(!preview)} className={`${button.outline} cursor-pointer`}>
            {preview ? <PenLine aria-hidden size={20} /> : <Eye aria-hidden size={20} />}
            {preview ? 'ارجع للتعديل' : 'شوفه قبل ما ينزل'}
          </button>
          {!locked && (
            <button type="button" onClick={save} disabled={busy} className={`${button.primary} cursor-pointer disabled:cursor-wait disabled:opacity-70`}>
              {busy ? 'بنحفظ…' : 'احفظ'}
            </button>
          )}
        </div>
      </div>

      {preview ? (
        <div
          className="overflow-hidden rounded-block bg-white pb-8 md:p-6"
          // Links inside the preview open beside the editor, so nothing typed is lost.
          onClickCapture={(event) => {
            const link = (event.target as HTMLElement).closest('a');
            if (!link) return;
            event.preventDefault();
            event.stopPropagation();
            window.open(link.href, '_blank', 'noopener');
          }}
        >
          <HotelDetails hotel={{ ...toHotel(form), photos: photos.approved }} />
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <fieldset disabled={locked || busy} className="flex min-w-0 flex-col gap-6">
            {locked && <p className="rounded-card bg-sky-tint p-4">الفندق ده مع المالك دلوقتي، فمش هينفع يتعدّل من حسابك.</p>}
            <Section title="بيانات الفندق">
              <div>
                <Field label="الاسم بالعربي" value={form.name} onChange={set('name')} error={errors.name} maxLength={120} />
                {twin && (
                  <p className="mt-1.5 text-[15px] font-medium text-warning">
                    فيه فندق بنفس الاسم: <a href={`#/hotel/${twin.id}`} target="_blank" className="underline">{twin.name}</a>. اتأكد إنك مش بتضيفه مرتين.
                  </p>
                )}
              </div>
              <Field label="أسماء تانية، كل اسم في سطر" value={form.otherNames} onChange={set('otherNames')} rows={2} hint="اكتب الاسم بالإنجليزي هنا، والأسماء القديمة. الزوار بيلاقوا الفندق بيها في البحث." />
              <Field label="عنوان الصفحة في اللينك" value={form.slug} onChange={set('slug')} error={errors.slug} ltr maxLength={80} hint="بيتكتب لوحده من الاسم الإنجليزي. بلاش تغيّره بعد النشر." />
              <Field label="المدينة" value={form.city} onChange={(v) => set('city')(v as HotelForm['city'])} error={errors.city} options={Object.entries(CITY_NAMES).map(([value, label]) => ({ value, label }))} />
              <Field label="المنطقة" value={form.area} onChange={set('area')} maxLength={80} suggestions={form.city ? AREAS[form.city] : undefined} />
              <Field label="العنوان" value={form.address} onChange={set('address')} maxLength={300} />
              <div>
                <Field label="مكانه على الخريطة" value={form.coordinates} onChange={set('coordinates')} error={errors.coordinates} ltr hint={farAway ? undefined : 'من خرايط جوجل: دوس كليك يمين على الفندق وانسخ الرقمين.'} />
                {farAway && <p role="alert" className="mt-1.5 text-[15px] font-medium text-warning">المكان ده بعيد عن {farAway}، والخريطة هتفتح عليه للزوار. راجع الرقمين.</p>}
              </div>
              <Field label="لينك موقع الفندق الرسمي" type="url" value={form.officialUrl} onChange={set('officialUrl')} error={errors.officialUrl} ltr maxLength={500} />
              <Field label="عدد النجوم" value={form.stars} onChange={set('stars')} options={STARS} hint="من مصدر رسمي بس، مش من مواقع الحجز." />
              <Field label="مصدر النجوم" value={form.starsSource} onChange={set('starsSource')} error={errors.starsSource} maxLength={200} hint="بيظهر للزوار. مثال: دليل الوزارة، يونيو 2022" />
              <div className="md:col-span-2">
                <Field label="وصف الفندق" value={form.summary} onChange={set('summary')} rows={4} maxLength={1500} hint="بكلامك إنت، بالعامية، ومن معلومات متأكد منها. ما تنسخش من موقع تاني." />
              </div>
            </Section>

            <Section title="الإثبات الرسمي" intro="إن الفندق مترخّص.">
              <Field label="جه منين؟" value={form.officialMethod} onChange={set('officialMethod')} options={OFFICIAL_METHODS} />
              <Field label="اسم الفندق زي ما هو مكتوب في الإثبات" value={form.officialName} onChange={set('officialName')} maxLength={200} />
              <Field label="المصدر بالتفصيل" value={form.officialSource} onChange={set('officialSource')} maxLength={300} hint="مثال: دليل الوزارة، محافظة جنوب سيناء، يونيو 2022. ده بيظهر للزوار، فمن غير أسماء أشخاص أو أرقام تليفونات." />
              <Field label="راجعته يوم" type="date" max={today} value={form.officialOn} onChange={set('officialOn')} error={errors.officialOn} />
              <Field label="لينك المصدر (لو فيه)" type="url" value={form.officialUrlSource} onChange={set('officialUrlSource')} error={errors.officialUrlSource} ltr maxLength={500} />
            </Section>

            <Section title="تأكيد إنه شغال دلوقتي" intro="لازم يكون عمره أقل من 12 شهر.">
              <Field label="اتأكدنا إزاي؟" value={form.confirmationMethod} onChange={set('confirmationMethod')} options={CONFIRMATION_METHODS} />
              <Field label="تاريخ التأكيد" type="date" max={today} value={form.confirmationOn} onChange={set('confirmationOn')} error={errors.confirmationOn} />
              <div className="md:col-span-2">
                <Field label="التفاصيل" value={form.confirmationSource} onChange={set('confirmationSource')} maxLength={300} hint="مثال: إيميل من إدارة الفندق. من غير أسماء أشخاص أو أرقام تليفونات." />
              </div>
            </Section>

            <Section title="فيه إيه في الفندق؟" intro='كل "فيه" أو "مفيش" لازم ليها مصدر وتاريخ.'>
              <FactFields facts={form.facts} errors={errors} today={today} onChange={set('facts')} />
            </Section>

            <Section title="المميزات والعيوب" intro="من معلومة مسجلة فوق، أو من زيارة مننا. مش من آراء الناس على مواقع تانية.">
              {loaded.hasPoints ? (
                <PointFields points={form.points} facts={form.facts} errors={errors} today={today} onChange={set('points')} />
              ) : (
                <p className="md:col-span-2">الجزء ده هيشتغل بعد تحديث قاعدة البيانات.</p>
              )}
            </Section>

            {id ? (
              <Photos hotel={id} role={role} today={today} photos={photos} />
            ) : (
              <Section title="الصور"><p className="md:col-span-2">احفظ الفندق الأول، وبعدها تقدر ترفع صوره.</p></Section>
            )}

            {loaded.row && (
              <Section title="أماكن قريبة منه" intro="المسافة بتتحسب لوحدها من آخر مكان محفوظ. كل اختيار بيتحفظ لوحده.">
                <NearbyPicker side="hotel" id={loaded.row.id} city={loaded.row.city} latitude={loaded.row.latitude} longitude={loaded.row.longitude} disabled={role !== 'owner'} />
              </Section>
            )}

            <Section title="ملاحظات ليك" intro="ما بتظهرش للزوار.">
              <div className="md:col-span-2"><Field label="الملاحظات" value={form.notes} onChange={set('notes')} rows={3} maxLength={3000} /></div>
            </Section>
            {loaded.row && <History key={`${loaded.row.updated_at}-${photos.version}`} hotel={loaded.row.id} />}
          </fieldset>
          <Checklist hotel={loaded.row} problems={loaded.problems} dirty={dirty} role={role} onChanged={async () => show(await load(id))} />
        </div>
      )}
    </>
  );
}
