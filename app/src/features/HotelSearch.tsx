'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { button } from '@/components/button';
import type { CardHotel } from '@/components/HotelCard';
import { HotelGrid } from '@/components/HotelGrid';
import type { Hotel } from '@/domain/hotel';
import { choices, FACILITY_GROUPS, MEALS, NO_FILTERS, readFilters, searchHotels, without, writeFilters, type Choice, type Filters, type Meal } from '@/domain/search';
import { newFilters, searchedText } from '@/domain/visits';
import { CITY_NAMES, countHotels, countStars, FACT_LABELS, Term } from '@/lib/text';
import { count } from './count';
import { setAddress, useAddress, WatchLinks } from './address';

export type SearchHotel = CardHotel & Pick<Hotel, 'city' | 'otherNames'>;

const choiceLabel = (choice: Choice): string => {
  if (choice.group === 'cities') return CITY_NAMES[choice.value];
  if (choice.group === 'stars') return countStars(choice.value);
  if (choice.group === 'meals') return MEALS[choice.value];
  if (choice.group === 'has') return FACT_LABELS[choice.value];
  return `"${choice.value}"`;
};

interface GroupProps<T extends string | number> {
  title: string;
  options: readonly { value: T; label: string }[];
  chosen: T[];
  onChange: (chosen: T[]) => void;
}

function Group<T extends string | number>({ title, options, chosen, onChange }: GroupProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-semibold">{title}</legend>
      <div className="grid grid-cols-2 gap-x-3 lg:grid-cols-1">
        {options.map(({ value, label }) => (
          <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={chosen.includes(value)}
              onChange={(event) => onChange(event.target.checked ? [...chosen, value] : chosen.filter((one) => one !== value))}
              className="size-5 shrink-0 accent-action"
            />
            <span><Term>{label}</Term></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const CITY_OPTIONS = (['hurghada', 'sharm'] as const).map((value) => ({ value, label: CITY_NAMES[value] }));
const STAR_OPTIONS = [5, 4, 3, 2, 1].map((value) => ({ value, label: countStars(value) }));
const MEAL_OPTIONS = (Object.keys(MEALS) as Meal[]).map((value) => ({ value, label: MEALS[value] }));

export function HotelSearch({ hotels }: { hotels: SearchHotel[] }) {
  const address = useAddress();
  const filters = useMemo(() => readFilters(address), [address]);
  const [open, setOpen] = useState(false);
  const { hotels: found, unknown } = useMemo(() => searchHotels(hotels, filters), [hotels, filters]);
  const chosen = choices(filters);
  const q = filters.q.trim();

  // Counts a search once the person stops typing, and what they did not find.
  useEffect(() => {
    if (!q) return;
    const timer = setTimeout(() => {
      count('search');
      const text = searchedText(q);
      const { hotels: match, unknown: maybe } = searchHotels(hotels, { ...NO_FILTERS, q });
      if (text && match.length + maybe.length === 0) count('search_empty', text);
    }, 1500);
    return () => clearTimeout(timer);
  }, [q, hotels]);

  const ticked = chosen.filter(({ group }) => group !== 'q').length;

  function apply(next: Filters, how: 'push' | 'replace' = 'push') {
    for (const name of newFilters(filters, next)) count('filter', name);
    setAddress(writeFilters(next), how);
  }
  const set = <K extends keyof Filters>(key: K) => (value: Filters[K]) => apply({ ...filters, [key]: value });

  return (
    <div className="mt-5 grid gap-x-10 gap-y-5 lg:grid-cols-[240px_1fr]">
      <WatchLinks />
      <div className="flex flex-wrap items-end gap-3 lg:col-span-2">
        <label className="min-w-0 grow basis-64 font-semibold">
          اسم الفندق أو المكان
          <input
            type="search"
            value={filters.q}
            maxLength={80}
            onChange={(event) => apply({ ...filters, q: event.target.value }, 'replace')}
            className="mt-1 block min-h-12 w-full rounded-field border border-edge px-4 font-normal"
          />
        </label>
        {filters.q.trim() && (
          <label className="font-semibold">
            الترتيب
            <select
              value={filters.sort}
              onChange={(event) => set('sort')(event.target.value as Filters['sort'])}
              className="mt-1 block min-h-12 rounded-field border border-edge bg-white px-4 font-normal"
            >
              <option value="match">الأقرب للبحث</option>
              <option value="name">بالاسم</option>
            </select>
          </label>
        )}
        <button type="button" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)} className={`${button.outline} cursor-pointer lg:hidden`}>
          <SlidersHorizontal aria-hidden size={20} />
          الفلاتر{ticked > 0 && ` (${ticked})`}
        </button>
      </div>

      <section id="filters" aria-label="الفلاتر" className={`${open ? 'flex' : 'hidden'} flex-col gap-5 rounded-card bg-soft p-5 lg:flex lg:self-start`}>
        <Group title="المدينة" options={CITY_OPTIONS} chosen={filters.cities} onChange={set('cities')} />
        <Group title="النجوم" options={STAR_OPTIONS} chosen={filters.stars} onChange={set('stars')} />
        <Group title="الأكل" options={MEAL_OPTIONS} chosen={filters.meals} onChange={set('meals')} />
        {FACILITY_GROUPS.map(({ title, keys }) => (
          <Group
            key={title}
            title={title}
            options={keys.map((value) => ({ value, label: FACT_LABELS[value] }))}
            chosen={filters.has.filter((key) => keys.includes(key))}
            onChange={(mine) => set('has')([...filters.has.filter((key) => !keys.includes(key)), ...mine])}
          />
        ))}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            document.getElementById('results')?.focus();
          }}
          className={`${button.primary} cursor-pointer lg:hidden`}
        >
          شوفوا النتيجة
        </button>
      </section>

      <section id="results" tabIndex={-1} aria-label="النتيجة" className="min-w-0 outline-none">
        {chosen.length > 0 && (
          <ul aria-label="اللي اخترتوه" className="mb-3 flex flex-wrap gap-2">
            {chosen.map((choice) => (
              <li key={`${choice.group} ${choice.value}`}>
                <button type="button" onClick={() => apply(without(filters, choice))} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-sky-tint px-4">
                  <span className="sr-only">شيلوا</span>
                  <Term>{choiceLabel(choice)}</Term>
                  <X aria-hidden size={17} />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => apply(NO_FILTERS)} className="min-h-11 cursor-pointer px-2 underline">امسحوا الكل</button>
            </li>
          </ul>
        )}
        <p role="status" className="mb-5 text-muted">{found.length > 0 ? countHotels(found.length) : 'مفيش فندق متأكدين إن فيه كل ده'}</p>
        {found.length > 0 ? (
          <HotelGrid hotels={found} beside />
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-block bg-sky-tint px-6 py-8 text-center">
            <Image src="/images/float.webp" alt="" width={800} height={581} className="h-32 w-auto" />
            <p>جرّبوا تشيلوا اختيار من اللي فوق، أو تكتبوا الاسم بطريقة تانية.</p>
          </div>
        )}
        {unknown.length > 0 && (
          <details className="mt-10 rounded-card bg-soft p-5">
            <summary className="min-h-11 cursor-pointer font-semibold">
              {countHotels(unknown.length)} ممكن يناسبكم، بس لسه مش عارفين كل اللي اخترتوه عنهم
            </summary>
            <div className="mt-4"><HotelGrid hotels={unknown} beside /></div>
          </details>
        )}
      </section>
    </div>
  );
}
