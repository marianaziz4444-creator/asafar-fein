'use client';

import { useEffect, useId, useState } from 'react';
import { button } from '@/components/button';
import { formatDate } from '@/lib/text';
import { supabase } from './client';
import { Field, Section } from './fields';
import { explain } from './session';
import { shrink } from './shrink';

const BUCKET = 'activity-photos';
const KINDS = [
  { value: 'owner_permission', label: 'المكان أو الشركة نفسها' },
  { value: 'own_photo', label: 'أنا اللي مصوّرها' },
  { value: 'licence', label: 'صاحب الصورة، برخصة مكتوبة' },
];

export interface PhotoColumns {
  photo_path: string | null;
  photo_alt: string | null;
  photo_credit: string | null;
  photo_rights_kind: string | null;
  photo_rights_holder: string | null;
  photo_rights_source: string | null;
  photo_rights_on: string | null;
}

export const NO_PHOTO: PhotoColumns = {
  photo_path: null, photo_alt: null, photo_credit: null, photo_rights_kind: null, photo_rights_holder: null, photo_rights_source: null, photo_rights_on: null,
};

interface Props {
  id: string;
  photo: PhotoColumns;
  /** The private file, opened in this tab only. */
  file?: string;
  today: string;
  /** Writes the columns and returns whether it worked. */
  onSave: (photo: PhotoColumns) => Promise<boolean>;
}

/** Opens the private file of a picture. Undefined while loading or when there is none. */
export function useActivityPhoto(path?: string | null): string | undefined {
  const [opened, setOpened] = useState<{ path: string; url: string }>();
  useEffect(() => {
    if (!path) return;
    let live = true;
    let url = '';
    void supabase()!.storage.from(BUCKET).download(path).then(({ data }) => {
      if (!live || !data) return;
      url = URL.createObjectURL(data);
      setOpened({ path, url });
    });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [path]);
  return opened && opened.path === path ? opened.url : undefined;
}

/** One picture of this exact place, saved apart from the rest of the form. */
export function ActivityPhoto({ id, photo, file, today, onSave }: Props) {
  const picker = useId();
  const [rights, setRights] = useState({ alt: '', kind: '', holder: '', source: '', on: '', credit: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const field = (key: keyof typeof rights) => ({ value: rights[key], onChange: (value: string) => setRights((old) => ({ ...old, [key]: value })) });
  const ready = rights.alt.trim().length >= 5 && rights.kind && rights.holder.trim().length > 1 && rights.source.trim().length > 1 && rights.on && rights.on <= today;
  const store = () => supabase()!.storage.from(BUCKET);

  async function upload(chosen: File) {
    setBusy(true);
    setError('');
    try {
      const picture = await shrink(chosen).catch(() => undefined);
      if (!picture) return setError('مقدرناش نقرا الصورة. جرّبها بصيغة JPG.');
      const path = `${id}/${crypto.randomUUID()}.${picture.blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
      const stored = await store().upload(path, picture.blob, { contentType: picture.blob.type });
      if (stored.error) return setError(explain(stored.error));
      const saved = await onSave({
        photo_path: path, photo_alt: rights.alt.trim(), photo_credit: rights.credit.trim() || null, photo_rights_kind: rights.kind,
        photo_rights_holder: rights.holder.trim(), photo_rights_source: rights.source.trim(), photo_rights_on: rights.on,
      });
      if (!saved) await store().remove([path]);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!photo.photo_path || !window.confirm('الصورة هتتشال وهتتمسح من عندنا، ومش هترجع غير لو رفعتها تاني. تشيلها؟')) return;
    setBusy(true);
    setError('');
    if (await onSave(NO_PHOTO)) {
      const { error: problem } = await store().remove([photo.photo_path]);
      if (problem) setError(explain(problem));
    }
    setBusy(false);
  }

  return (
    <Section title="الصورة" intro="صورة المكان ده نفسه، وبإذن مكتوب. مش لازم: من غيرها المكان هيظهر بالكلام بس.">
      {photo.photo_path ? (
        <div className="flex flex-col gap-3 md:col-span-2">
          {file && <img src={file} alt={photo.photo_alt ?? ''} className="aspect-[3/2] w-full max-w-md rounded-field bg-soft object-cover" />}
          <p>{photo.photo_alt}</p>
          <p className="text-[15px] text-muted">الإذن من {photo.photo_rights_holder}: {photo.photo_rights_source}، {photo.photo_rights_on && formatDate(photo.photo_rights_on)}</p>
          <button type="button" disabled={busy} onClick={remove} className={`${button.outline} cursor-pointer self-start disabled:opacity-60`}>شيل الصورة</button>
        </div>
      ) : (
        <>
          <Field label="الصورة فيها إيه؟" maxLength={200} hint="بيتقري للي مش شايف الصورة." {...field('alt')} />
          <Field label="مين ادّى الإذن؟" options={KINDS} {...field('kind')} />
          <Field label="اسم صاحب الصورة" maxLength={200} {...field('holder')} />
          <Field label="الإذن موجود فين؟" maxLength={300} hint="مثال: إيميل من الشركة بعنوان كذا." {...field('source')} />
          <Field label="تاريخ الإذن" type="date" max={today} {...field('on')} />
          <Field label="الاسم اللي يظهر للزوار (لو مطلوب)" maxLength={120} {...field('credit')} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor={picker} className="font-medium">اختار الصورة</label>
            <input
              id={picker}
              type="file"
              accept="image/*"
              disabled={!ready || busy}
              onChange={(e) => {
                const chosen = e.target.files?.[0];
                e.target.value = '';
                if (chosen) void upload(chosen);
              }}
              className="min-h-12 w-full rounded-field border border-dashed border-edge p-2 disabled:bg-soft disabled:opacity-60"
            />
            <p className="text-[15px] text-muted">{ready ? 'بنصغّرها وبنشيل منها مكان التصوير.' : 'كمّل الوصف وبيانات الإذن عشان تقدر تختار.'}</p>
          </div>
        </>
      )}
      <p role="status" className="empty:hidden md:col-span-2">{busy && 'ثواني…'}</p>
      {error && <p role="alert" className="font-medium text-error md:col-span-2">{error}</p>}
    </Section>
  );
}
