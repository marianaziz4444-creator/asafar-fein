'use client';

import { useEffect, useState } from 'react';

const EVERY = 10_000;
const TRIES = 36;

/** Asks the site itself whether the hotel's page is there, until it matches what was decided. */
export function LiveStatus({ slug, expected }: { slug: string; expected: boolean }) {
  const [live, setLive] = useState<boolean>();
  const [late, setLate] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    let stopped = false;
    async function look(tries: number) {
      let found: boolean | undefined;
      try {
        const { ok, status } = await fetch(`/hotels/${slug}/`, { method: 'HEAD', cache: 'no-store' });
        if (ok || status === 404) found = ok;
      } catch {
        // No connection right now: the next try may work.
      }
      if (stopped) return;
      if (found !== undefined) setLive(found);
      if (found === expected) return;
      if (tries === 0) return setLate(true);
      timer = window.setTimeout(() => void look(tries - 1), EVERY);
    }
    void look(TRIES);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [slug, expected]);

  if (live === expected) {
    return live ? (
      <p role="status" className="font-medium text-success">
        ظاهر على الموقع دلوقتي.{' '}
        <a href={`/hotels/${slug}/`} target="_blank" className="inline-flex min-h-11 items-center underline">افتح صفحته</a>
      </p>
    ) : (
      <p role="status" className="font-medium">مش ظاهر على الموقع.</p>
    );
  }
  if (late) {
    return (
      <p role="alert" className="font-medium text-error">
        الموقع لسه ما اتحدّثش. ارجع لصفحة الفنادق وشوف &quot;تحديث الموقع&quot;.
      </p>
    );
  }
  return (
    <p role="status" className="font-medium text-warning">
      {expected ? 'بينزل على الموقع. بياخد حوالي دقيقتين.' : 'بيتشال من الموقع. بياخد حوالي دقيقتين.'}
    </p>
  );
}
