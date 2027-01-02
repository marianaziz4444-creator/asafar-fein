import type { CityIntro as Intro } from '@/lib/catalogue';
import { formatDate } from '@/lib/text';

/** Also shown in the admin while the text is being written. */
export function CityIntro({ intro }: { intro: Intro }) {
  return (
    <>
      <p className="max-w-[68ch] text-lg whitespace-pre-line">{intro.intro}</p>
      <p className="mt-2 text-[15px] text-muted">المصدر: {intro.source}، {formatDate(intro.checkedOn)}</p>
    </>
  );
}
