import type { Hotel } from '@/domain/hotel';
import type { FactRow } from './form';
import { PUBLICATION, VERIFICATION } from './labels';
import { FACT_LABELS, STATE_LABELS } from '@/lib/text';

type Values = Record<string, unknown>;

export interface LogRow {
  id: number;
  at: string;
  table_name: string;
  action: string;
  reason: string | null;
  before: Values | null;
  after: Values | null;
}

export interface Entry {
  at: string;
  lines: string[];
  reason?: string;
}

const FIELDS: Record<string, string> = {
  name: 'الاسم', other_names: 'الأسماء التانية', slug: 'عنوان الصفحة', city: 'المدينة', area: 'المنطقة', address: 'العنوان',
  latitude: 'المكان على الخريطة', longitude: 'المكان على الخريطة', stars: 'النجوم', stars_source: 'النجوم', summary: 'الوصف',
  official_url: 'لينك الموقع الرسمي', official_name: 'الإثبات الرسمي', official_method: 'الإثبات الرسمي', official_source: 'الإثبات الرسمي',
  official_url_source: 'الإثبات الرسمي', official_on: 'الإثبات الرسمي', confirmation_method: 'التأكيد', confirmation_source: 'التأكيد',
  confirmation_on: 'التأكيد', notes: 'الملاحظات',
};

function describe({ table_name, action, before, after }: LogRow): string[] {
  if (table_name === 'hotel_points') {
    const point = (after ?? before) as { kind: 'pro' | 'con'; text: string };
    return [`${point.kind === 'pro' ? 'ميزة' : 'عيب'}${after ? '' : ' اتشال'}: ${point.text}`];
  }
  if (table_name === 'hotel_activities') return [after ? 'مكان قريب اتضاف' : 'مكان قريب اتشال'];
  if (!after) return [];
  if (table_name === 'hotel_facts') {
    const fact = after as unknown as FactRow;
    return [`${FACT_LABELS[fact.key]}: ${[STATE_LABELS[fact.state], fact.detail].filter(Boolean).join('، ')}`];
  }
  if (table_name === 'hotel_photos') {
    if (action === 'insert') return ['صورة اترفعت'];
    if (before?.status !== after.status) return [after.status === 'approved' ? 'صورة اتعتمدت' : 'صورة اتشالت'];
    return ['بيانات صورة اتعدّلت'];
  }
  if (table_name === 'videos') return [`فيديو ${action === 'insert' ? 'اتضاف' : 'اتعدّل'}: ${after.title}`];
  if (action === 'insert') return ['الفندق اتضاف'];
  const lines: string[] = [];
  const changed = (key: string) => JSON.stringify(before?.[key]) !== JSON.stringify(after[key]);
  if (changed('publication')) lines.push(`الحالة بقت: ${PUBLICATION[after.publication as Hotel['publication']]}`);
  if (changed('verification')) lines.push(`التأكيد بقى: ${VERIFICATION[after.verification as Hotel['verification']]}`);
  const fields = [...new Set(Object.keys(FIELDS).filter(changed).map((key) => FIELDS[key]))];
  if (fields.length > 0) lines.push(`اتعدّل: ${fields.join('، ')}`);
  return lines;
}

/** Newest first. Everything saved together has the same time, so it becomes one entry. */
export function toEntries(rows: LogRow[]): Entry[] {
  const entries: Entry[] = [];
  for (const row of [...rows].sort((a, b) => a.id - b.id)) {
    const lines = describe(row);
    if (lines.length === 0) continue;
    // The part after "confirmed:" lists the boxes ticked when publishing.
    const reason = row.reason?.split(/(?: \| )?confirmed: /)[0] || undefined;
    const last = entries.at(-1);
    if (last?.at === row.at) {
      last.lines.push(...lines);
      last.reason ??= reason;
    } else {
      entries.push({ at: row.at, lines, reason });
    }
  }
  return entries.reverse();
}
