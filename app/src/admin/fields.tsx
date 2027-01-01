'use client';

import { useId } from 'react';

export const control = 'w-full rounded-field border border-edge bg-white px-4 disabled:bg-soft aria-invalid:border-2 aria-invalid:border-error';

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  type?: 'text' | 'date' | 'url';
  /** Number of lines; more than one shows a larger box. */
  rows?: number;
  ltr?: boolean;
  max?: string;
  maxLength?: number;
  suggestions?: string[];
  options?: { value: string; label: string }[];
}

/** One labelled field: text, long text, date or list, with its hint and error attached. */
export function Field({ label, value, onChange, hint, error, type = 'text', rows = 1, ltr, max, maxLength, suggestions, options }: Props) {
  const id = useId();
  const shared = {
    id,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(e.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
    dir: ltr ? 'ltr' : undefined,
  };
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">{label}</label>
      {options ? (
        <select {...shared} className={`${control} min-h-12`}>
          <option value="">اختار</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : rows > 1 ? (
        <textarea {...shared} rows={rows} maxLength={maxLength} className={`${control} py-3`} />
      ) : (
        <input {...shared} type={type} max={max} maxLength={maxLength} list={suggestions && `${id}-list`} className={`${control} min-h-12`} />
      )}
      {suggestions && <datalist id={`${id}-list`}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
      {hint && <p id={`${id}-hint`} className="text-[15px] text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-[15px] font-medium text-error">{error}</p>}
    </div>
  );
}

export function Section({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="rounded-block bg-white p-5 md:p-7">
      <h2 id={id} className="text-xl">{title}</h2>
      {intro && <p className="mt-1 text-muted">{intro}</p>}
      <div className="mt-5 grid gap-5 md:grid-cols-2">{children}</div>
    </section>
  );
}
