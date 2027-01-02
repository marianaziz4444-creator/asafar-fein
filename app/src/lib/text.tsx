import type { City, FactKey, FactState } from '@/domain/hotel';

/** English travel terms stay in English letters inside Arabic text. */
export function En({ children }: { children: React.ReactNode }) {
  return <bdi lang="en">{children}</bdi>;
}

/** Marks a data value as English when it is written in Latin letters. */
export function Term({ children }: { children: string }) {
  return /^[\x20-\x7e]+$/.test(children) ? <En>{children}</En> : <>{children}</>;
}

export const CITY_NAMES: Record<City, string> = { hurghada: 'الغردقة', sharm: 'شرم الشيخ' };

export const FACT_LABELS: Record<FactKey, string> = {
  beach: 'الشط',
  meals: 'الأكل',
  aquaPark: 'Aqua park',
  kidsClub: 'Kids club',
  kidsPool: 'بيسين للأولاد',
  familyRooms: 'Family rooms',
  wifi: 'Wi-Fi',
  heatedPool: 'Heated pool',
  airportTransfer: 'Airport transfer',
  wheelchair: 'مجهّز للكراسي المتحركة',
  pool: 'بيسين',
  snorkeling: 'Snorkeling',
  diving: 'Diving',
  gym: 'جيم',
  spa: 'Spa',
  parking: 'مكان للعربيات',
};

export const STATE_LABELS: Record<FactState, string> = {
  yes: 'فيه',
  no: 'مفيش',
  unknown: 'لسه مش عارفين',
  unverified: 'لسه بنتأكد',
  na: 'مش بينطبق هنا',
};

const dates = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'long', timeZone: 'UTC' });

export function formatDate(iso: string): string {
  return dates.format(new Date(`${iso}T00:00:00Z`));
}

export function countStars(n: number): string {
  if (n === 1) return 'نجمة واحدة';
  if (n === 2) return 'نجمتين';
  return `${n} نجوم`;
}

/** Arabic counting: one, two, 3 to 10, then 11 and up. */
export function countHotels(n: number): string {
  if (n === 0) return 'مفيش فنادق لسه';
  if (n === 1) return 'فندق واحد';
  if (n === 2) return 'فندقين';
  return `${n} ${n % 100 >= 3 && n % 100 <= 10 ? 'فنادق' : 'فندق'}`;
}
