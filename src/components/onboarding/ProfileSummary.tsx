'use client';

import { JOB_LABELS } from '@/lib/jobs';
import { birthdayToDate, type Profile } from '@/lib/profile';
import { ZODIAC_LABELS, ZODIAC_SYMBOLS, getZodiacSign } from '@/lib/zodiac';

interface ProfileSummaryProps {
  profile: Profile;
  onEdit: () => void;
}

/** 'YYYY-MM-DD' → '1995년 7월 15일'. */
function formatBirthday(birthday: string): string {
  const [y, m, d] = birthday.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

/**
 * 저장된 프로필 요약 — 단계 6에서 Hero(12별자리 목록)로 대체될 placeholder.
 * 별자리는 저장값이 아니라 생일에서 파생한다([[zodiac]] 단일 진실원천).
 */
export function ProfileSummary({ profile, onEdit }: ProfileSummaryProps) {
  const sign = getZodiacSign(birthdayToDate(profile.birthday));

  return (
    <section
      aria-labelledby="summary-heading"
      className="flex flex-col items-center gap-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] px-8 py-10 text-center shadow-[var(--shadow-card)]"
    >
      <span aria-hidden="true" className="text-6xl text-[var(--color-accent)]">
        {ZODIAC_SYMBOLS[sign]}
      </span>
      <div className="flex flex-col gap-1">
        <h2 id="summary-heading" className="text-[length:var(--text-title)] text-[var(--color-text)]">
          {ZODIAC_LABELS[sign]}
        </h2>
        <p className="text-[var(--color-text-muted)]">
          {JOB_LABELS[profile.jobGroup]} · {formatBirthday(profile.birthday)}
        </p>
      </div>
      <p className="max-w-sm text-[length:var(--text-sm)] text-[var(--color-text-faint)]">
        오늘의 운세 화면은 곧 준비돼요. 그동안 입력한 정보를 확인하거나 수정할 수 있어요.
      </p>
      <button
        type="button"
        onClick={onEdit}
        className="rounded-[var(--radius-pill)] border border-[var(--color-border-strong)] px-6 py-2.5 text-[var(--color-text)] transition-colors duration-[var(--duration-fast)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
      >
        수정하기
      </button>
    </section>
  );
}
