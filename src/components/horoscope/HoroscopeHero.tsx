import type { HoroscopeEntry } from '@/lib/horoscope.schema';
import { ZODIAC_LABELS } from '@/lib/zodiac';
import { JOB_LABELS, type JobGroup } from '@/lib/jobs';
import { ZodiacBadge } from './ZodiacBadge';

interface HoroscopeHeroProps {
  /** 내 별자리의 운세 한 건. */
  entry: HoroscopeEntry;
  jobGroup: JobGroup;
}

/**
 * 내 별자리 Hero — 화면 최상단 강조 영역. 큰 별자리 배지 + 전체 조언 + 키워드/행운의 아이템.
 * 색은 의미를 담는다: 키워드는 액센트(금), 행운의 아이템은 스타(블루).
 */
export function HoroscopeHero({ entry, jobGroup }: HoroscopeHeroProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="flex flex-col gap-6 rounded-[var(--radius-lg)] border border-[var(--color-accent)] bg-[var(--color-surface-raised)] px-7 py-9 shadow-[var(--shadow-glow)] sm:px-10 sm:py-11"
    >
      <p className="text-[length:var(--text-sm)] uppercase tracking-[0.3em] text-[var(--color-accent)]">
        {JOB_LABELS[jobGroup]} · 오늘의 운세
      </p>

      <div className="flex flex-col gap-2">
        <ZodiacBadge sign={entry.sign} size="lg" showLabel={false} />
        <h2
          id="hero-heading"
          className="text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)] tracking-[var(--tracking-tight)] text-[var(--color-text)]"
        >
          {ZODIAC_LABELS[entry.sign]}
        </h2>
      </div>

      <p className="max-w-2xl text-[length:var(--text-lead)] leading-[var(--leading-normal)] text-[var(--color-text)]">
        {entry.advice}
      </p>

      <dl className="flex flex-wrap gap-x-8 gap-y-3 text-[length:var(--text-base)]">
        <div className="flex items-baseline gap-2">
          <dt className="text-[var(--color-text-faint)]">오늘의 키워드</dt>
          <dd className="font-medium text-[var(--color-accent)]">{entry.keyword}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="text-[var(--color-text-faint)]">행운의 아이템</dt>
          <dd className="font-medium text-[var(--color-star)]">{entry.luckyItem}</dd>
        </div>
      </dl>
    </section>
  );
}
