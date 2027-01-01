import { Check, CircleHelp, Clock, Minus, X } from 'lucide-react';
import type { Fact, FactState } from '@/domain/hotel';
import { STATE_LABELS, Term } from '@/lib/text';

const LOOK: Record<FactState, { Icon: typeof Check; color: string }> = {
  yes: { Icon: Check, color: 'text-success' },
  no: { Icon: X, color: 'text-ink' },
  unknown: { Icon: CircleHelp, color: 'text-muted' },
  unverified: { Icon: Clock, color: 'text-warning' },
  na: { Icon: Minus, color: 'text-muted' },
};

/** A fact that was never recorded reads as "unknown", never as "no". */
export function FactValue({ fact }: { fact: Fact | undefined }) {
  const state = fact?.state ?? 'unknown';
  const { Icon, color } = LOOK[state];
  const text = state === 'yes' && fact?.detail ? fact.detail : STATE_LABELS[state];
  return (
    <span className={`inline-flex items-center gap-2 font-semibold ${color}`}>
      <Icon aria-hidden size={18} strokeWidth={2.5} className="shrink-0" />
      <span><Term>{text}</Term></span>
    </span>
  );
}
