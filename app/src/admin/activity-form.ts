import type { City } from '@/domain/hotel';
import { CATEGORIES, isInCity, type Activity, type Category } from '@/domain/places';
import { oldestAccepted } from '@/domain/visibility';
import { CITY_NAMES } from '@/lib/text';
import { parseCoordinates } from './form';

export type ActivityStatus = 'draft' | 'pending' | 'verified' | 'rejected' | 'inactive';

export const ACTIVITY_STATUS: Record<ActivityStatus, string> = {
  draft: 'مسودة', pending: 'مستني مراجعة', verified: 'مؤكد', rejected: 'مرفوض', inactive: 'متوقف',
};

export interface ActivityRow {
  name: string;
  kind: Activity['kind'];
  category: Category;
  description: string;
  city: City;
  area: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  route: string | null;
  operator_name: string | null;
  official_url: string | null;
  verification_method: string | null;
  source_name: string | null;
  source_url: string | null;
  checked_on: string | null;
  notes: string;
}

const EMPTY = {
  name: '', kind: 'place', category: '', description: '', city: '', area: '', address: '', coordinates: '', route: '', operator: '',
  officialUrl: '', method: '', source: '', sourceUrl: '', checkedOn: '', notes: '',
};

export type ActivityForm = typeof EMPTY;
export type ActivityErrors = Partial<Record<keyof ActivityForm, string>>;

const orNull = (value: string) => value.trim() || null;

export function toActivityForm(row?: ActivityRow): ActivityForm {
  if (!row) return EMPTY;
  return {
    name: row.name, kind: row.kind, category: row.category, description: row.description, city: row.city, area: row.area, address: row.address,
    coordinates: row.latitude != null && row.longitude != null ? `${row.latitude}, ${row.longitude}` : '',
    route: row.route ?? '', operator: row.operator_name ?? '', officialUrl: row.official_url ?? '', method: row.verification_method ?? '',
    source: row.source_name ?? '', sourceUrl: row.source_url ?? '', checkedOn: row.checked_on ?? '', notes: row.notes,
  };
}

/** The database has the same rules; these say which field to fix. */
export function validateActivity(form: ActivityForm, today: string, publishing: boolean): ActivityErrors {
  const errors: ActivityErrors = {};
  const short = (key: keyof ActivityForm, least: number) => form[key].trim().length > 0 && form[key].trim().length < least;
  if (form.name.trim().length < 3) errors.name = 'اكتب اسم المكان.';
  if (!(form.category in CATEGORIES)) errors.category = 'اختار النوع.';
  if (!(form.city in CITY_NAMES)) errors.city = 'اختار المدينة.';
  const place = parseCoordinates(form.coordinates);
  if (form.coordinates.trim() && !place) errors.coordinates = 'انسخ الرقمين زي ما هما من الخريطة، مثال: 27.25, 33.81';
  else if (place && form.city in CITY_NAMES && !isInCity(place, form.city as City)) errors.coordinates = `المكان ده بعيد عن ${CITY_NAMES[form.city as City]}. راجع الرقمين.`;
  if (short('route', 5)) errors.route = 'اكتب الرحلة بتروح فين، أو سيبها فاضية.';
  if (short('operator', 2)) errors.operator = 'اكتب الاسم كامل، أو سيبه فاضي.';
  if (short('source', 2)) errors.source = 'اكتب المصدر كامل.';
  for (const key of ['officialUrl', 'sourceUrl'] as const) {
    if (form[key].trim() && !/^https?:\/\/\S+\.\S+$/.test(form[key].trim())) errors[key] = 'اللينك لازم يبدأ بـ https://';
  }
  if (form.checkedOn > today) errors.checkedOn = 'التاريخ ده لسه ما جاش.';
  if (publishing) {
    if (form.description.trim().length < 30) errors.description = 'اكتب وصف من 30 حرف على الأقل.';
    if (!form.coordinates.trim()) errors.coordinates = 'حدد المكان على الخريطة.';
    if (form.kind === 'operator' && !form.operator.trim()) errors.operator = 'اكتب اسم الشركة.';
    if (!form.method) errors.method = 'اختار اتأكدت إزاي.';
    if (!form.source.trim()) errors.source = 'اكتب المصدر.';
    if (!form.checkedOn) errors.checkedOn = 'اكتب تاريخ المراجعة.';
    else if (form.checkedOn < oldestAccepted(today)) errors.checkedOn = 'المراجعة أقدم من 12 شهر. راجع المكان تاني.';
  }
  return errors;
}

/** Only for a form without errors. */
export function toActivityRow(form: ActivityForm): ActivityRow {
  const place = parseCoordinates(form.coordinates);
  return {
    name: form.name.trim(), kind: form.kind as Activity['kind'], category: form.category as Category, description: form.description.trim(),
    city: form.city as City, area: form.area.trim(), address: form.address.trim(), latitude: place?.latitude ?? null, longitude: place?.longitude ?? null,
    route: orNull(form.route), operator_name: orNull(form.operator), official_url: orNull(form.officialUrl), verification_method: orNull(form.method),
    source_name: orNull(form.source), source_url: orNull(form.sourceUrl), checked_on: orNull(form.checkedOn), notes: form.notes.trim(),
  };
}
