import { CITY_NAMES, countStars, FACT_LABELS } from '@/lib/text';
import { MEALS, type Meal } from '@/domain/search';
import type { City, FactKey } from '@/domain/hotel';

export interface Total {
  event: string;
  subject: string;
  total: number;
}

export interface Line {
  label: string;
  total: number;
}

const PAGES: Record<string, string> = {
  home: 'الرئيسية', hotels: 'كل الفنادق', hotel: 'صفحات الفنادق', destinations: 'المدن', hurghada: 'صفحة الغردقة', sharm: 'صفحة شرم الشيخ',
  compare: 'المقارنة', favourites: 'المفضلة', videos: 'الفيديوهات', about: 'عن الموقع', 'how-we-verify': 'بنتأكد إزاي؟',
};
const SOURCES: Record<string, string> = {
  direct: 'كتبوا اللينك أو فتحوه من برنامج', facebook: 'فيسبوك', instagram: 'انستجرام', google: 'جوجل', youtube: 'يوتيوب', tiktok: 'تيك توك', other: 'مواقع تانية',
};

function filterLabel(subject: string): string {
  const [group, value = ''] = subject.split(':');
  if (group === 'city') return CITY_NAMES[value as City];
  if (group === 'stars') return countStars(Number(value));
  if (group === 'meals') return MEALS[value as Meal];
  return FACT_LABELS[value as FactKey] ?? value;
}

export const sum = (totals: Total[], event: string) => totals.filter((t) => t.event === event).reduce((all, t) => all + t.total, 0);

/** The first ten of one kind, largest first. Names come from the hotels and videos themselves. */
export function lines(totals: Total[], event: string, names: Record<string, string> = {}): Line[] {
  const label = (subject: string) =>
    event === 'page' ? PAGES[subject] ?? subject : event === 'source' ? SOURCES[subject] ?? subject : event === 'filter' ? filterLabel(subject) : names[subject] ?? subject;
  return totals.filter((t) => t.event === event).sort((a, b) => b.total - a.total).slice(0, 10).map((t) => ({ label: label(t.subject), total: t.total }));
}
