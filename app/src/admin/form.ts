import { FACT_KEYS, type City, type Fact, type FactKey, type FactState, type Hotel, type Point } from '@/domain/hotel';

/** A hotel as the admin reads it from the database. */
export interface HotelRow {
  id: string;
  slug: string;
  name: string;
  other_names: string[];
  city: City;
  area: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  stars: number | null;
  stars_source: string | null;
  summary: string;
  official_url: string | null;
  official_name: string | null;
  official_method: string | null;
  official_source: string | null;
  official_url_source: string | null;
  official_on: string | null;
  confirmation_method: string | null;
  confirmation_source: string | null;
  confirmation_on: string | null;
  notes: string;
  verification: Hotel['verification'];
  publication: Hotel['publication'];
  updated_at: string;
}

export interface FactRow {
  key: FactKey;
  state: FactState;
  detail: string | null;
  source: string | null;
  checked_on: string | null;
}

export interface FactForm {
  /** Empty until someone answers. */
  state: FactState | '';
  detail: string;
  source: string;
  checkedOn: string;
}

export interface PointRow {
  kind: Point['kind'];
  text: string;
  fact_key: FactKey | null;
  visited_on: string | null;
}

export interface PointForm {
  kind: Point['kind'];
  text: string;
  /** A fact, our own visit, or empty until chosen. */
  basis: FactKey | 'visit' | '';
  visitedOn: string;
}

export const MAX_POINTS = 12;

/** Everything typed in the editor, as text. */
export interface HotelForm {
  name: string;
  otherNames: string;
  slug: string;
  city: City | '';
  area: string;
  address: string;
  coordinates: string;
  stars: string;
  starsSource: string;
  summary: string;
  officialUrl: string;
  officialName: string;
  officialMethod: string;
  officialSource: string;
  officialUrlSource: string;
  officialOn: string;
  confirmationMethod: string;
  confirmationSource: string;
  confirmationOn: string;
  notes: string;
  facts: Record<FactKey, FactForm>;
  points: PointForm[];
}

export type Errors = Partial<Record<keyof HotelForm | `fact.${FactKey}` | `point.${number}`, string>>;

const emptyFact: FactForm = { state: '', detail: '', source: '', checkedOn: '' };

export function toForm(row?: HotelRow, facts: FactRow[] = [], points: PointRow[] = []): HotelForm {
  const saved = new Map(facts.map((f) => [f.key, f]));
  return {
    name: row?.name ?? '',
    otherNames: row?.other_names.join('\n') ?? '',
    slug: row?.slug ?? '',
    city: row?.city ?? '',
    area: row?.area ?? '',
    address: row?.address ?? '',
    coordinates: row?.latitude != null && row.longitude != null ? `${row.latitude}, ${row.longitude}` : '',
    stars: row?.stars ? String(row.stars) : '',
    starsSource: row?.stars_source ?? '',
    summary: row?.summary ?? '',
    officialUrl: row?.official_url ?? '',
    officialName: row?.official_name ?? '',
    officialMethod: row?.official_method ?? '',
    officialSource: row?.official_source ?? '',
    officialUrlSource: row?.official_url_source ?? '',
    officialOn: row?.official_on ?? '',
    confirmationMethod: row?.confirmation_method ?? '',
    confirmationSource: row?.confirmation_source ?? '',
    confirmationOn: row?.confirmation_on ?? '',
    notes: row?.notes ?? '',
    facts: Object.fromEntries(
      FACT_KEYS.map((key) => {
        const f = saved.get(key);
        return [key, f ? { state: f.state, detail: f.detail ?? '', source: f.source ?? '', checkedOn: f.checked_on ?? '' } : emptyFact];
      }),
    ) as Record<FactKey, FactForm>,
    points: points.map((p) => ({ kind: p.kind, text: p.text, basis: p.fact_key ?? 'visit', visitedOn: p.visited_on ?? '' })),
  };
}

/** Reads "27.25, 33.81", the way map apps copy it. Undefined when it is not a place in Egypt. */
export function parseCoordinates(text: string): { latitude: number; longitude: number } | undefined {
  const match = /^\(?\s*(-?\d{1,3}(?:\.\d+)?)\s*[,،]\s*(-?\d{1,3}(?:\.\d+)?)\s*\)?$/.exec(text.trim());
  if (!match) return undefined;
  const [latitude, longitude] = [Number(match[1]), Number(match[2])].map((n) => Math.round(n * 1e5) / 1e5) as [number, number];
  return latitude >= 22 && latitude <= 31.7 && longitude >= 24.7 && longitude <= 37 ? { latitude, longitude } : undefined;
}

/** Builds the page address from the first name written in English letters. */
export function suggestSlug(otherNames: string): string {
  const latin = otherNames.split('\n').find((name) => /[a-z]/i.test(name)) ?? '';
  return latin
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
}

const isLink = (text: string) => /^https:\/\/[^\s]+\.[^\s]+$/.test(text.trim());
export const isClaim = (state: string) => state === 'yes' || state === 'no';

/** Only what stops a draft from being saved. What stops publishing is decided by the database. */
export function validate(form: HotelForm, today: string): Errors {
  const errors: Errors = {};
  if (form.name.trim().length < 2) errors.name = 'اكتب اسم الفندق.';
  if (!form.city) errors.city = 'اختار المدينة.';
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug.trim())) {
    errors.slug = 'استخدم حروف إنجليزي صغيرة وأرقام وشرطة بس، زي my-hotel.';
  }
  if (form.coordinates.trim() && !parseCoordinates(form.coordinates)) {
    errors.coordinates = 'انسخ الرقمين من الخريطة زي ما هم، مثال: 27.2579, 33.8116';
  }
  if (form.stars && !form.starsSource.trim()) errors.starsSource = 'اكتب عدد النجوم جه منين.';
  if (form.officialUrl.trim() && !isLink(form.officialUrl)) errors.officialUrl = 'اللينك لازم يبدأ بـ https://';
  if (form.officialUrlSource.trim() && !isLink(form.officialUrlSource)) errors.officialUrlSource = 'اللينك لازم يبدأ بـ https://';
  if (form.officialOn > today) errors.officialOn = 'التاريخ ده لسه ما جاش.';
  if (form.confirmationOn > today) errors.confirmationOn = 'التاريخ ده لسه ما جاش.';
  for (const key of FACT_KEYS) {
    const fact = form.facts[key];
    if (!isClaim(fact.state)) continue;
    if (!fact.source.trim() || !fact.checkedOn) errors[`fact.${key}`] = 'اكتب المصدر والتاريخ، أو اختار "لسه بنتأكد".';
    else if (fact.checkedOn > today) errors[`fact.${key}`] = 'التاريخ ده لسه ما جاش.';
  }
  form.points.forEach(({ text, basis, visitedOn }, i) => {
    if (text.trim().length < 3) errors[`point.${i}`] = 'اكتب الملاحظة، أو شيل السطر.';
    else if (!basis) errors[`point.${i}`] = 'اختار الملاحظة دي مبنية على إيه.';
    else if (basis === 'visit' && !visitedOn) errors[`point.${i}`] = 'اكتب تاريخ الزيارة.';
    else if (basis === 'visit' && visitedOn > today) errors[`point.${i}`] = 'التاريخ ده لسه ما جاش.';
    else if (basis !== 'visit' && !isClaim(form.facts[basis].state)) errors[`point.${i}`] = 'المعلومة دي ما بقتش "فيه" أو "مفيش". اختار غيرها.';
  });
  return errors;
}

const orNull = (text: string) => text.trim() || null;

/** Call only after validate() found nothing. Statuses are never sent: the database refuses them. */
export function toRow(form: HotelForm) {
  const place = parseCoordinates(form.coordinates);
  return {
    name: form.name.trim(),
    other_names: form.otherNames.split('\n').map((n) => n.trim()).filter(Boolean),
    slug: form.slug.trim(),
    city: form.city,
    area: form.area.trim(),
    address: form.address.trim(),
    latitude: place?.latitude ?? null,
    longitude: place?.longitude ?? null,
    stars: form.stars ? Number(form.stars) : null,
    stars_source: form.stars ? orNull(form.starsSource) : null,
    summary: form.summary.trim(),
    official_url: orNull(form.officialUrl),
    official_name: orNull(form.officialName),
    official_method: orNull(form.officialMethod),
    official_source: orNull(form.officialSource),
    official_url_source: orNull(form.officialUrlSource),
    official_on: orNull(form.officialOn),
    confirmation_method: orNull(form.confirmationMethod),
    confirmation_source: orNull(form.confirmationSource),
    confirmation_on: orNull(form.confirmationOn),
    notes: form.notes.trim(),
  };
}

/** Answers without a claim keep no source, so an old one cannot be left behind by mistake. */
export function toFactRows(form: HotelForm): FactRow[] {
  return FACT_KEYS.flatMap((key) => {
    const { state, detail, source, checkedOn } = form.facts[key];
    if (!state) return [];
    const sourced = isClaim(state) || state === 'na';
    return {
      key,
      state,
      detail: state === 'yes' ? orNull(detail) : null,
      source: sourced ? orNull(source) : null,
      checked_on: sourced ? orNull(checkedOn) : null,
    };
  });
}

export function toPointRows(form: HotelForm): PointRow[] {
  return form.points.map(({ kind, text, basis, visitedOn }) => ({
    kind,
    text: text.trim(),
    fact_key: basis && basis !== 'visit' ? basis : null,
    visited_on: basis === 'visit' ? orNull(visitedOn) : null,
  }));
}

/** The same shape the public site uses, for the preview. */
export function toHotel(form: HotelForm): Hotel {
  const row = toRow(form);
  return {
    slug: row.slug,
    name: row.name || 'فندق من غير اسم',
    country: 'EG',
    city: form.city || 'hurghada',
    area: row.area,
    address: row.address,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
    stars: row.stars && row.stars_source ? { count: row.stars as 1 | 2 | 3 | 4 | 5, source: row.stars_source } : undefined,
    summary: row.summary,
    officialUrl: row.official_url && isLink(row.official_url) ? row.official_url : undefined,
    verification: 'pending',
    publication: 'draft',
    officialRecord: row.official_source && row.official_on ? { source: row.official_source, on: row.official_on } : undefined,
    recentConfirmation:
      row.confirmation_source && row.confirmation_on ? { source: row.confirmation_source, on: row.confirmation_on } : undefined,
    facts: Object.fromEntries(
      toFactRows(form).map((f): [FactKey, Fact] => [
        f.key,
        { state: f.state, detail: f.detail ?? undefined, source: f.source ?? undefined, checkedOn: f.checked_on ?? undefined },
      ]),
    ),
    points: toPointRows(form).map((p) => ({ kind: p.kind, text: p.text, fact: p.fact_key ?? undefined, visitedOn: p.visited_on ?? undefined })),
  };
}
