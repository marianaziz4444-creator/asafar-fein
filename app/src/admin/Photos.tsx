'use client';

import { useId, useRef, useState } from 'react';
import { button } from '@/components/button';
import { formatDate } from '@/lib/text';
import { supabase } from './client';
import { Field, Section } from './fields';
import { explain, notReady, type Role } from './session';
import { shrink } from './shrink';
import { BUCKET, type HotelPhotos, type PhotoRow } from './use-photos';

const MOST = 12;
const KINDS = [
  { value: 'hotel_permission', label: 'الفندق نفسه' },
  { value: 'own_photo', label: 'أنا اللي مصوّرها' },
  { value: 'licence', label: 'صاحب الصورة، برخصة مكتوبة' },
];
const noRights = { kind: '', holder: '', source: '', on: '', credit: '' };

interface Props {
  hotel: string;
  role: Role;
  today: string;
  photos: HotelPhotos;
}

/** Photos are saved one by one as they change, apart from the "save" button of the form. */
export function Photos({ hotel, role, today, photos }: Props) {
  const picker = useId();
  const [rights, setRights] = useState(noRights);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const saving = useRef<Promise<void>>(Promise.resolve());
  const set = (key: keyof typeof noRights) => (value: string) => setRights((old) => ({ ...old, [key]: value }));
  const rows = photos.rows ?? [];
  const room = MOST - rows.length;
  const ready = rights.kind && rights.holder.trim().length > 1 && rights.source.trim().length > 1 && rights.on && rights.on <= today;

  async function run(label: string, work: () => Promise<void>) {
    setBusy(label);
    setError('');
    try {
      await saving.current;
      await work();
    } catch (problem) {
      setError(
        notReady(problem) ? 'اكتب الصورة فيها إيه الأول، 5 حروف على الأقل.'
        : problem instanceof Error && !('code' in problem) && !('status' in problem) ? problem.message
        : explain(problem),
      );
    }
    await photos.reload().catch(() => {});
    setBusy('');
  }

  const upload = (files: File[]) =>
    run('بنرفع الصور…', async () => {
      const db = supabase()!;
      let position = Math.max(0, ...rows.map((row) => row.position));
      for (const file of files.slice(0, room)) {
        const picture = await shrink(file).catch(() => {
          throw new Error(`مقدرناش نقرا الصورة "${file.name}". جرّبها بصيغة JPG.`);
        });
        const path = `${hotel}/${crypto.randomUUID()}.${picture.blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
        const store = db.storage.from(BUCKET);
        const stored = await store.upload(path, picture.blob, { contentType: picture.blob.type });
        if (stored.error) throw stored.error;
        const added = await db.from('hotel_photos').insert({
          hotel_id: hotel, path, width: picture.width, height: picture.height, position: ++position,
          rights_kind: rights.kind, rights_holder: rights.holder.trim(), rights_source: rights.source.trim(), rights_on: rights.on,
          credit: rights.credit.trim() || null,
        });
        if (added.error) {
          await store.remove([path]);
          throw added.error;
        }
      }
      if (files.length > room) throw new Error(`الفندق بياخد ${MOST} صورة بالكتير، فالباقي ما اترفعش.`);
    });

  async function change(row: PhotoRow, values: Partial<PhotoRow>) {
    const { error: problem } = await supabase()!.from('hotel_photos').update(values).eq('id', row.id);
    if (problem) throw problem;
  }

  // Leaving the description to press a button saves it without blocking that button;
  // every other action waits for it.
  function saveAlt(row: PhotoRow, alt: string) {
    setError('');
    saving.current = change(row, { alt }).then(photos.reload).catch((problem) => setError(explain(problem)));
  }

  async function setStatus(row: PhotoRow, status: 'approved' | 'withdrawn') {
    const { error: problem } = await supabase()!.rpc('set_photo_status', { p_photo: row.id, p_status: status, p_exact_hotel: status === 'approved' });
    if (problem) throw problem;
  }

  const remove = (row: PhotoRow) => {
    if (!window.confirm('الصورة هتتشال من الموقع وهتتمسح من عندنا، ومش هترجع غير لو رفعتها تاني. تشيلها؟')) return;
    void run('بنشيل الصورة…', async () => {
      await setStatus(row, 'withdrawn');
      const { error: problem } = await supabase()!.storage.from(BUCKET).remove([row.path]);
      if (problem) throw problem;
    });
  };

  const small = `${button.outline} cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`;
  return (
    <Section title="الصور" intro="صور الفندق ده نفسه بس، وبإذن مكتوب. كل تغيير هنا بيتحفظ لوحده.">
      {photos.failed !== undefined && <p role="alert" className="md:col-span-2">{explain(photos.failed)}</p>}
      {rows.length > 0 && (
        <ul className="grid gap-5 md:col-span-2 md:grid-cols-2">
          {rows.map((row, index) => (
            <li key={row.id} className="flex flex-col gap-3 rounded-card border border-line p-4">
              {photos.files[row.path] ? (
                <img src={photos.files[row.path]} alt={row.alt} className="aspect-[4/3] w-full rounded-field bg-soft object-cover" />
              ) : (
                <p className="text-error">الصورة مش راضية تفتح.</p>
              )}
              <p className="text-[15px]">
                <strong className={row.status === 'approved' ? 'text-success' : 'text-warning'}>
                  {row.status === 'approved' ? 'معتمدة' : 'مستنية اعتماد'}
                </strong>
                {index === 0 && '، أول صورة'}
                <span className="block text-muted">الإذن من {row.rights_holder}: {row.rights_source}، {formatDate(row.rights_on)}</span>
              </p>
              <AltField row={row} disabled={!!busy} onSave={(alt) => saveAlt(row, alt)} />
              <div className="flex flex-wrap gap-2">
                {role === 'owner' && row.status === 'pending' && (
                  <button type="button" disabled={!!busy} onClick={() => run('بنعتمد الصورة…', () => setStatus(row, 'approved'))} className={small}>
                    دي صورة الفندق ده نفسه، اعتمدها
                  </button>
                )}
                {index > 0 && (
                  <button type="button" disabled={!!busy} onClick={() => run('بنرتّب…', () => change(row, { position: rows[0]!.position - 1 }))} className={small}>
                    خليها أول صورة
                  </button>
                )}
                {role === 'owner' && <button type="button" disabled={!!busy} onClick={() => remove(row)} className={small}>شيلها</button>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {photos.rows && room > 0 && (
        <>
          <p className="font-semibold md:col-span-2">ارفع صور جديدة: اكتب الإذن الأول، وهيتسجّل مع كل الصور اللي هتختارها.</p>
          <Field label="مين ادّى الإذن؟" value={rights.kind} onChange={set('kind')} options={KINDS} />
          <Field label="اسم صاحب الصور" value={rights.holder} onChange={set('holder')} maxLength={200} hint="مثال: إدارة الفندق. من غير أرقام تليفونات." />
          <Field label="الإذن موجود فين؟" value={rights.source} onChange={set('source')} maxLength={300} hint="مثال: إيميل من الفندق بعنوان كذا." />
          <Field label="تاريخ الإذن" type="date" max={today} value={rights.on} onChange={set('on')} />
          <Field label="الاسم اللي يظهر للزوار (لو مطلوب)" value={rights.credit} onChange={set('credit')} maxLength={120} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor={picker} className="font-medium">اختار الصور</label>
            <input
              id={picker}
              type="file"
              accept="image/*"
              multiple
              disabled={!ready || !!busy}
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = '';
                if (files.length > 0) void upload(files);
              }}
              className="min-h-12 w-full rounded-field border border-dashed border-edge p-2 disabled:bg-soft disabled:opacity-60"
            />
            <p className="text-[15px] text-muted">{ready ? `تقدر ترفع ${room} كمان. بنصغّرها وبنشيل منها مكان التصوير.` : 'كمّل بيانات الإذن عشان تقدر تختار.'}</p>
          </div>
        </>
      )}
      <p role="status" className="empty:hidden md:col-span-2">{busy}</p>
      {error && <p role="alert" className="font-medium text-error md:col-span-2">{error}</p>}
    </Section>
  );
}

/** Saves when the person leaves the field. */
function AltField({ row, disabled, onSave }: { row: PhotoRow; disabled: boolean; onSave: (alt: string) => void }) {
  const [alt, setAlt] = useState(row.alt);
  return (
    <div
      onBlur={() => {
        if (!disabled && alt.trim() !== row.alt) onSave(alt.trim());
      }}
    >
      <Field label="الصورة دي فيها إيه؟" value={alt} onChange={setAlt} maxLength={200} hint="بيتقري للي مش شايف الصورة. مثال: البيسين الكبير قدام البحر." />
    </div>
  );
}
