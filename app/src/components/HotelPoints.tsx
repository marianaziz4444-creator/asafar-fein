import { Minus, Plus } from 'lucide-react';
import type { Hotel, Point } from '@/domain/hotel';
import { supportedPoints } from '@/domain/points';
import { FACT_LABELS, formatDate, Term } from '@/lib/text';

const GROUPS = [
  { kind: 'pro', title: 'اللي ممكن يعجبكم', Icon: Plus, color: 'text-success' },
  { kind: 'con', title: 'اللي تاخدوا بالكم منه', Icon: Minus, color: 'text-warning' },
] as const;

function Basis({ point, facts }: { point: Point; facts: Hotel['facts'] }) {
  if (point.visitedOn) return <>من زيارتنا للفندق يوم {formatDate(point.visitedOn)}</>;
  const source = point.fact && facts[point.fact]?.source;
  return point.fact && <>من معلومة: <Term>{FACT_LABELS[point.fact]}</Term>{source && ` (${source})`}</>;
}

export function HotelPoints({ hotel }: { hotel: Pick<Hotel, 'points' | 'facts'> }) {
  const points = supportedPoints(hotel);
  if (points.length === 0) return null;
  return (
    <section className="mt-9" aria-labelledby="points">
      <h2 id="points" className="text-2xl md:text-[28px]">يناسبكم ولا لأ؟</h2>
      <p>ملاحظات من المعلومات اللي عندنا أو من زيارتنا، مش تقييم للفندق.</p>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {GROUPS.map(({ kind, title, Icon, color }) => {
          const mine = points.filter((point) => point.kind === kind);
          return mine.length > 0 && (
            <div key={kind} className="rounded-card bg-soft p-5">
              <h3 className="text-lg">{title}</h3>
              <ul className="mt-2 flex flex-col gap-3">
                {mine.map((point) => (
                  <li key={point.text} className="flex gap-2.5">
                    <Icon aria-hidden size={20} strokeWidth={2.5} className={`mt-1 shrink-0 ${color}`} />
                    <span>
                      {point.text}
                      <span className="block text-[15px] text-muted"><Basis point={point} facts={hotel.facts} /></span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
