import type { City } from '@/domain/hotel';
import { parseVideoUrl } from '@/domain/video';

export interface VideoRow {
  title: string;
  summary: string;
  url: string;
  hotel_id: string | null;
  city: City | null;
  owner: 'own' | 'partner';
  credit: string | null;
  rights_source: string | null;
  rights_on: string | null;
  filmed_on: string | null;
}

export interface VideoForm {
  title: string;
  summary: string;
  url: string;
  /** A hotel's id, a city, or empty until chosen. */
  place: string;
  owner: 'own' | 'partner' | '';
  credit: string;
  rightsSource: string;
  rightsOn: string;
  filmedOn: string;
}

export type VideoErrors = Partial<Record<keyof VideoForm, string>>;

const isCity = (place: string): place is City => place === 'hurghada' || place === 'sharm';
const orNull = (value: string) => value.trim() || null;

export function toVideoForm(row?: VideoRow): VideoForm {
  return {
    title: row?.title ?? '',
    summary: row?.summary ?? '',
    url: row?.url ?? '',
    place: row?.hotel_id ?? row?.city ?? '',
    owner: row?.owner ?? '',
    credit: row?.credit ?? '',
    rightsSource: row?.rights_source ?? '',
    rightsOn: row?.rights_on ?? '',
    filmedOn: row?.filmed_on ?? '',
  };
}

/** The database has the same rules; these say which field to fix. */
export function validateVideo(form: VideoForm, today: string, publishing: boolean): VideoErrors {
  const errors: VideoErrors = {};
  if (!parseVideoUrl(form.url)) errors.url = 'اللينك ده مش لفيديو واحد على يوتيوب أو فيسبوك. افتح الفيديو نفسه وانسخ اللينك من شريط العنوان.';
  if (form.title.trim().length < 3) errors.title = 'اكتب عنوان للفيديو.';
  if (!form.place) errors.place = 'اختار الفيديو بيعرض إيه.';
  if (!form.owner) errors.owner = 'اختار مين صوّر الفيديو.';
  if (form.filmedOn > today) errors.filmedOn = 'التاريخ ده لسه ما جاش.';
  if (form.owner === 'partner') {
    if (form.rightsOn > today) errors.rightsOn = 'التاريخ ده لسه ما جاش.';
    if (publishing) {
      if (!form.credit.trim()) errors.credit = 'اكتب اسم صاحب الفيديو.';
      if (!form.rightsSource.trim()) errors.rightsSource = 'اكتب الإذن وصلنا إزاي.';
      if (!form.rightsOn) errors.rightsOn = 'اكتب تاريخ الإذن.';
    }
  }
  return errors;
}

/** Only for a form without errors. */
export function toVideoRow(form: VideoForm): VideoRow {
  const partner = form.owner === 'partner';
  return {
    title: form.title.trim(),
    summary: form.summary.trim(),
    url: parseVideoUrl(form.url)?.url ?? '',
    hotel_id: isCity(form.place) ? null : form.place,
    city: isCity(form.place) ? form.place : null,
    owner: partner ? 'partner' : 'own',
    credit: partner ? orNull(form.credit) : null,
    rights_source: partner ? orNull(form.rightsSource) : null,
    rights_on: partner ? orNull(form.rightsOn) : null,
    filmed_on: orNull(form.filmedOn),
  };
}
