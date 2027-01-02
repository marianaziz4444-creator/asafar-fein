'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { button } from '@/components/button';
import { comparePath } from '@/domain/compare';
import { countHotels } from '@/lib/text';
import { useCompared } from './lists';

/** Follows the visitor between pages while they choose hotels to compare. */
export function CompareTray() {
  const { list, remove } = useCompared();
  if (usePathname().startsWith('/compare') || list.length === 0) return null;
  return (
    <section aria-label="فنادق المقارنة" className="sticky bottom-0 z-5 border-t border-line bg-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-2">
        {/* Names do not fit beside the button on a phone; the comparison itself lists them. */}
        <p className="md:hidden">للمقارنة: {countHotels(list.length)}</p>
        <ul className="hidden min-w-0 flex-wrap gap-x-4 md:flex">
          {list.map(({ slug, name }) => (
            <li key={slug} className="flex min-w-0 items-center">
              <span className="truncate">{name}</span>
              <button type="button" onClick={() => remove(slug)} aria-label={`شيلوا ${name} من المقارنة`} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full">
                <X aria-hidden size={18} />
              </button>
            </li>
          ))}
        </ul>
        {list.length > 1 ? (
          <Link href={comparePath(list.map(({ slug }) => slug))} className={button.primary}>قارنوا دلوقتي</Link>
        ) : (
          <p className="flex min-h-12 items-center text-muted">اختاروا فندق كمان</p>
        )}
      </div>
    </section>
  );
}
