const base =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold no-underline transition-transform duration-150 active:scale-[0.97]';

export const button = {
  primary: `${base} bg-action text-white hover:bg-action-hover`,
  /** A choice that is on or off. */
  toggle: 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-edge bg-white px-4 font-semibold text-ink hover:bg-soft aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white',
  outline: `${base} border border-edge bg-white text-ink hover:bg-soft`,
};
