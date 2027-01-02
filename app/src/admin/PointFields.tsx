'use client';

import { Plus, Trash2 } from 'lucide-react';
import { button } from '@/components/button';
import { FACT_KEYS } from '@/domain/hotel';
import { FACT_LABELS, STATE_LABELS } from '@/lib/text';
import { Field } from './fields';
import { isClaim, MAX_POINTS, type Errors, type HotelForm, type PointForm } from './form';

const KINDS = { pro: 'ميزة', con: 'عيب' } as const;

interface Props {
  points: PointForm[];
  facts: HotelForm['facts'];
  errors: Errors;
  today: string;
  onChange: (points: PointForm[]) => void;
}

export function PointFields({ points, facts, errors, today, onChange }: Props) {
  const set = (index: number, change: Partial<PointForm>) => onChange(points.map((p, i) => (i === index ? { ...p, ...change } : p)));
  const bases = [
    ...FACT_KEYS.filter((key) => isClaim(facts[key].state)).map((key) => {
      const { state, detail } = facts[key];
      return { value: key as string, label: `${FACT_LABELS[key]}: ${(state === 'yes' && detail) || (state && STATE_LABELS[state])}` };
    }),
    { value: 'visit', label: 'زيارة مننا للفندق' },
  ];

  return (
    <div className="flex flex-col gap-5 md:col-span-2">
      {points.map((point, i) => {
        const error = errors[`point.${i}`];
        return (
          <fieldset key={i} id={`point-${i}`} className="border-t border-line pt-4">
            <legend className="float-start mb-2 w-full font-semibold">{KINDS[point.kind]}</legend>
            <div className="clear-both grid items-start gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Field label="الملاحظة" value={point.text} maxLength={200} onChange={(text) => set(i, { text })} />
              </div>
              <Field
                label="مبنية على إيه؟"
                value={bases.some((b) => b.value === point.basis) ? point.basis : ''}
                options={bases}
                onChange={(basis) => set(i, { basis: basis as PointForm['basis'] })}
              />
              {point.basis === 'visit' && (
                <Field label="تاريخ الزيارة" type="date" max={today} value={point.visitedOn} onChange={(visitedOn) => set(i, { visitedOn })} />
              )}
            </div>
            {error && <p role="alert" className="mt-2 text-[15px] font-medium text-error">{error}</p>}
            <button type="button" onClick={() => onChange(points.filter((_, other) => other !== i))} className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 underline">
              <Trash2 aria-hidden size={18} />
              شيل ال{KINDS[point.kind]}
            </button>
          </fieldset>
        );
      })}
      {points.length < MAX_POINTS && (
        <div className="flex flex-wrap gap-3">
          {(['pro', 'con'] as const).map((kind) => (
            <button key={kind} type="button" onClick={() => onChange([...points, { kind, text: '', basis: '', visitedOn: '' }])} className={`${button.outline} cursor-pointer`}>
              <Plus aria-hidden size={20} />
              ضيف {KINDS[kind]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
