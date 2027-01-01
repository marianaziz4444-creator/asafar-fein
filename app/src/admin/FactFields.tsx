'use client';

import { useState } from 'react';
import { button } from '@/components/button';
import { FACT_KEYS, type FactKey, type FactState } from '@/domain/hotel';
import { FACT_LABELS, STATE_LABELS, Term } from '@/lib/text';
import { Field } from './fields';
import type { Errors, FactForm, HotelForm } from './form';

const STATES: FactState[] = ['yes', 'no', 'unknown', 'unverified', 'na'];
const DETAIL_HINTS: Partial<Record<FactKey, string>> = {
  beach: 'مثال: رملة، وبتاع الفندق',
  meals: 'مثال: All inclusive',
};
const SUGGESTED: Partial<Record<FactKey, string[]>> = {
  meals: ['All inclusive', 'Full board', 'Half board', 'فطار بس'],
};

const needsSource = (f: FactForm) => f.state === 'yes' || f.state === 'no';

interface Props {
  facts: HotelForm['facts'];
  errors: Errors;
  today: string;
  onChange: (facts: HotelForm['facts']) => void;
}

export function FactFields({ facts, errors, today, onChange }: Props) {
  const [source, setSource] = useState('');
  const [checkedOn, setCheckedOn] = useState('');
  const set = (key: FactKey, change: Partial<FactForm>) => onChange({ ...facts, [key]: { ...facts[key], ...change } });

  function fillEmpty() {
    onChange(
      Object.fromEntries(
        FACT_KEYS.map((key) => {
          const fact = facts[key];
          return [key, needsSource(fact) && !fact.source.trim() && !fact.checkedOn ? { ...fact, source: source.trim(), checkedOn } : fact];
        }),
      ) as HotelForm['facts'],
    );
  }

  return (
    <div className="flex flex-col gap-6 md:col-span-2">
      <div className="grid items-start gap-4 rounded-card bg-soft p-4 md:grid-cols-2">
        <Field label="مصدر واحد لكذا معلومة" value={source} onChange={setSource} maxLength={300} hint="مثال: رد من الفندق بالإيميل" />
        <Field label="تاريخ المصدر ده" type="date" max={today} value={checkedOn} onChange={setCheckedOn} />
        <button type="button" disabled={!source.trim() || !checkedOn} onClick={fillEmpty} className={`${button.outline} cursor-pointer justify-self-start disabled:opacity-60`}>
          حطه في المعلومات اللي من غير مصدر
        </button>
      </div>

      {FACT_KEYS.map((key) => {
        const fact = facts[key];
        const error = errors[`fact.${key}`];
        return (
          <fieldset key={key} id={`fact-${key}`} className="border-t border-line pt-4">
            <legend className="float-start mb-2 w-full font-semibold"><Term>{FACT_LABELS[key]}</Term></legend>
            <div className="clear-both flex flex-wrap gap-2">
              {STATES.map((state) => (
                <label
                  key={state}
                  className="flex min-h-11 cursor-pointer items-center rounded-full border border-edge px-4 has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
                >
                  <input type="radio" name={key} value={state} checked={fact.state === state} onChange={() => set(key, { state })} className="sr-only" />
                  {STATE_LABELS[state]}
                </label>
              ))}
            </div>
            {needsSource(fact) && (
              <div className="mt-3 grid items-start gap-4 md:grid-cols-3">
                {fact.state === 'yes' && (
                  <Field label="تفاصيل قصيرة (مش شرط)" value={fact.detail} maxLength={120} hint={DETAIL_HINTS[key]} suggestions={SUGGESTED[key]} onChange={(detail) => set(key, { detail })} />
                )}
                <Field label="المصدر" value={fact.source} maxLength={300} onChange={(value) => set(key, { source: value })} />
                <Field label="تاريخ المراجعة" type="date" max={today} value={fact.checkedOn} onChange={(value) => set(key, { checkedOn: value })} />
              </div>
            )}
            {error && <p role="alert" className="mt-2 text-[15px] font-medium text-error">{error}</p>}
          </fieldset>
        );
      })}
    </div>
  );
}
