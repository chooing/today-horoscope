import type { HoroscopeSet } from '@/lib/horoscope.schema';
import type { ZodiacSign } from '@/lib/zodiac';
import { HoroscopeCard } from './HoroscopeCard';

interface HoroscopeListProps {
  /** 12별자리 전체. 내 별자리도 포함되어 목록 안에서 활성 표시된다. */
  entries: HoroscopeSet;
  mySign: ZodiacSign;
}

/**
 * 12별자리 운세 목록 — 반응형 그리드(1→2→3열). 내 별자리 카드는 활성 상태로 강조한다.
 * Hero가 내 별자리를 이미 크게 보여주지만, 요구사항대로 목록 안에서도 활성으로 노출한다.
 */
export function HoroscopeList({ entries, mySign }: HoroscopeListProps) {
  return (
    <section aria-labelledby="list-heading" className="flex flex-col gap-5">
      <h2
        id="list-heading"
        className="text-[length:var(--text-base)] font-medium uppercase tracking-[0.2em] text-[var(--color-text-muted)]"
      >
        12별자리 오늘의 운세
      </h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
          <li key={entry.sign}>
            <HoroscopeCard entry={entry} active={entry.sign === mySign} />
          </li>
        ))}
      </ul>
    </section>
  );
}
