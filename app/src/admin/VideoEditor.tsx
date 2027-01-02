'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { button } from '@/components/button';
import { VideoPlayer } from '@/components/VideoPlayer';
import { parseVideoUrl } from '@/domain/video';
import { supabase } from './client';
import { Field, Section } from './fields';
import { explain, type Role } from './session';
import { toVideoForm, toVideoRow, validateVideo, type VideoErrors, type VideoForm, type VideoRow } from './video-form';
import { VIDEO_STATUS, type VideoPublication } from './VideoList';

interface Saved extends VideoRow {
  id: string;
  publication: VideoPublication;
  updated_at: string;
}

const COLUMNS = 'id, title, summary, url, hotel_id, city, owner, credit, rights_source, rights_on, filmed_on, publication, updated_at';
const LEAVE = 'فيه تعديلات لسه ما اتحفظتش. تخرج من غير ما تحفظها؟';
const DONE: Record<VideoPublication, string> = {
  draft: 'اتحفظ كمسودة.',
  published: 'اتحفظ، وهيظهر على الموقع خلال دقايق.',
  archived: 'اتنقل للأرشيف.',
};

export function VideoEditor({ id, role }: { id?: string; role: Role }) {
  const [saved, setSaved] = useState<Saved>();
  const [hotels, setHotels] = useState<{ id: string; name: string; publication: string }[]>();
  const [form, setForm] = useState<VideoForm>(() => toVideoForm());
  const [errors, setErrors] = useState<VideoErrors>({});
  const [message, setMessage] = useState<{ text: string; bad: boolean }>();
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const dirty = JSON.stringify(form) !== JSON.stringify(toVideoForm(saved));
  const locked = role !== 'owner' && saved?.publication === 'published';

  useEffect(() => {
    let live = true;
    const db = supabase()!;
    void Promise.all([
      db.from('hotels').select('id, name, publication').order('name'),
      id ? db.from('videos').select(COLUMNS).eq('id', id).single<Saved>() : undefined,
    ]).then(([all, video]) => {
      if (!live) return;
      const error = all.error ?? video?.error;
      if (error) return setMessage({ text: explain(error), bad: true });
      if (video?.data) {
        setSaved(video.data);
        setForm(toVideoForm(video.data));
      }
      setHotels(all.data ?? []);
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

  async function save(publication: VideoPublication) {
    if (busy) return;
    const found = validateVideo(form, today, publication === 'published');
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setMessage({ text: 'فيه حاجات محتاجة تتصلّح فوق.', bad: true });
      requestAnimationFrame(() => document.querySelector<HTMLElement>('main [aria-invalid=true]')?.focus());
      return;
    }
    setBusy(true);
    setMessage(undefined);
    const table = supabase()!.from('videos');
    const row = { ...toVideoRow(form), publication };
    const { data, error } = await (saved
      // The time stops one window from overwriting what another one saved.
      ? table.update(row).eq('id', saved.id).eq('updated_at', saved.updated_at)
      : table.insert(row)
    ).select(COLUMNS).maybeSingle<Saved>();
    setBusy(false);
    if (error) {
      const twice = error.code === '23505';
      if (twice) setErrors({ url: 'الفيديو ده متضاف قبل كده.' });
      return setMessage({ text: twice ? 'الفيديو ده متضاف قبل كده.' : explain(error), bad: true });
    }
    if (!data) return setMessage({ text: 'الفيديو ده اتغيّر من مكان تاني. انسخ كلامك وافتحه من جديد.', bad: true });
    const wasPublic = saved?.publication === 'published';
    setSaved(data);
    setForm(toVideoForm(data));
    // Without this, a reload would open an empty form again.
    if (!id) window.history.replaceState(null, '', `#/video/${data.id}`);
    setMessage({ text: wasPublic && publication !== 'published' ? 'اتشال، وهيختفي من الموقع خلال دقايق.' : DONE[publication], bad: false });
  }

  const set = (key: keyof VideoForm) => (value: string) => {
    setForm((old) => ({ ...old, [key]: value }));
    setErrors((old) => ({ ...old, [key]: undefined }));
  };
  const field = (key: keyof VideoForm) => ({ value: form[key], onChange: set(key), error: errors[key] });
  const link = parseVideoUrl(form.url);
  const hotel = hotels?.find((one) => one.id === form.place);
  const published = saved?.publication === 'published';

  return (
    <>
      <a
        href="#/videos"
        onClick={(event) => {
          if (dirty && !window.confirm(LEAVE)) event.preventDefault();
        }}
        className="inline-flex min-h-11 items-center gap-2 underline"
      >
        <ArrowRight aria-hidden size={18} />
        كل الفيديوهات
      </a>
      <h1 className="text-3xl">{saved?.title ?? 'فيديو جديد'}</h1>
      {saved && <p className="text-muted">{VIDEO_STATUS[saved.publication]}</p>}
      {!hotels && !message && <p role="status" className="mt-4">ثواني…</p>}
      {hotels && (
        <fieldset disabled={busy || locked} className="mt-4 flex min-w-0 flex-col gap-6">
          <Section title="الفيديو" intro="الفيديو بيفضل على يوتيوب أو فيسبوك. هنا بنحفظ اللينك بس.">
            <Field label="لينك الفيديو" type="url" ltr {...field('url')} />
            <Field label="العنوان" maxLength={120} {...field('title')} />
            <Field
              label="بيعرض إيه؟"
              options={[
                { value: 'hurghada', label: 'مدينة الغردقة' },
                { value: 'sharm', label: 'مدينة شرم الشيخ' },
                ...hotels.filter((one) => one.publication !== 'archived' || one.id === form.place).map((one) => ({ value: one.id, label: one.name })),
              ]}
              hint={hotel && hotel.publication !== 'published' ? 'الفيديو هيظهر لما الفندق ده يتنشر.' : 'اختار فندق بس لو الفيديو بيعرض الفندق ده نفسه.'}
              {...field('place')}
            />
            <Field label="اتصوّر يوم" type="date" max={today} hint="لو عارف التاريخ." {...field('filmedOn')} />
            <div className="md:col-span-2">
              <Field label="وصف قصير" rows={2} maxLength={300} hint="مش لازم." {...field('summary')} />
            </div>
          </Section>
          <Section title="حق استخدام الفيديو">
            <Field
              label="مين صوّره؟"
              options={[{ value: 'own', label: 'إحنا اللي صوّرناه' }, { value: 'partner', label: 'حد تاني، ومعانا إذن منه' }]}
              {...field('owner')}
            />
            {form.owner === 'partner' && (
              <>
                <Field label="اسم صاحب الفيديو" maxLength={120} hint="بيظهر للزوار." {...field('credit')} />
                <Field label="الإذن وصلنا إزاي؟" maxLength={300} hint="مش بيظهر للزوار. مثال: إيميل من الفندق." {...field('rightsSource')} />
                <Field label="تاريخ الإذن" type="date" max={today} {...field('rightsOn')} />
              </>
            )}
          </Section>
          {link && (
            <Section title="جرّبه قبل ما تنشره">
              <VideoPlayer key={link.url} video={link} title={form.title || 'الفيديو'} />
            </Section>
          )}
          {locked ? (
            <p>الفيديو منشور، فالمالك بس اللي يقدر يعدّله.</p>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              {role === 'owner' && (
                <button type="button" onClick={() => save('published')} className={`${button.primary} cursor-pointer disabled:opacity-70`}>
                  {published ? 'احفظ التعديل على الموقع' : 'انشر الفيديو'}
                </button>
              )}
              <button type="button" onClick={() => save('draft')} className={`${button.outline} cursor-pointer disabled:opacity-70`}>
                {published ? 'شيله من الموقع' : 'احفظه كمسودة'}
              </button>
              {saved && saved.publication === 'draft' && (
                <button type="button" onClick={() => save('archived')} className="min-h-11 cursor-pointer px-2 underline">انقله للأرشيف</button>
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
