import type { HoroscopeEntry } from '@/lib/horoscope.schema';
import { ZodiacBadge } from './ZodiacBadge';

interface HoroscopeCardProps {
  entry: HoroscopeEntry;
  /** 내 별자리 카드면 활성 표시(액센트 보더 + 글로우). */
  active?: boolean;
}

/**
 * 목록 속 한 별자리 카드 — 별자리 배지 + 키워드 + 조언(2줄까지).
 * 활성 상태(내 별자리)는 온보딩 JobSelect의 선택 패턴과 동일하게 액센트 보더·raised·글로우로 강조하고
 * aria-current로 보조기술에도 알린다.
 */
export function HoroscopeCard({ entry, active = false }: HoroscopeCardProps) {
  return (
    <article
      aria-current={active ? 'true' : undefined}
      className={`flex h-full flex-col gap-3 rounded-[var(--radius-md)] border px-5 py-5 transition-[transform,border-color,background-color] duration-[var(--duration-normal)] ease-[var(--ease-out-expo)] hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        active
          ? 'border-[var(--color-accent)] bg-[var(--color-surface-raised)] shadow-[var(--shadow-glow)]'
          : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
      }`}
    >
      <header className="flex items-center justify-between gap-2">
        <ZodiacBadge sign={entry.sign} size="sm" />
        {active && (
          <span className="rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-2.5 py-0.5 text-[length:var(--text-sm)] font-medium text-[var(--color-bg-deep)]">
            내 별자리
          </span>
        )}
      </header>
      <p className="line-clamp-2 text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-[var(--color-text-muted)]">
        {entry.advice}
      </p>
      <p className="mt-auto text-[length:var(--text-sm)] text-[var(--color-text-faint)]">
        키워드 <span className="text-[var(--color-star)]">{entry.keyword}</span>
      </p>
    </article>
  );
}
