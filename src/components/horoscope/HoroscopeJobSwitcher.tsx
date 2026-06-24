'use client';

import { JOB_GROUPS, JOB_LABELS, type JobGroup } from '@/lib/jobs';

interface HoroscopeJobSwitcherProps {
  value: JobGroup;
  onChange: (job: JobGroup) => void;
  /** 프로필 전체 수정(생일 포함)으로 이동. */
  onEdit: () => void;
  /** 운세 fetch 진행 중이면 비활성화해 중복 전환을 막는다. */
  disabled?: boolean;
}

/**
 * 홈 화면 직업군 전환 — 세그먼트형 라디오. 직업군을 바꾸면 운세 전체가 갱신된다.
 * 네이티브 라디오(sr-only)를 세그먼트로 스타일링해 화살표 이동·체크 상태를 기본으로 얻고,
 * 포커스 링은 :has(:focus-visible)로 세그먼트에 그린다(온보딩 JobSelect와 동일 패턴).
 */
export function HoroscopeJobSwitcher({
  value,
  onChange,
  onEdit,
  disabled = false,
}: HoroscopeJobSwitcherProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div
        role="radiogroup"
        aria-label="직업군"
        className="inline-flex rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1"
      >
        {JOB_GROUPS.map((job) => {
          const checked = value === job;
          return (
            <label
              key={job}
              className={`cursor-pointer rounded-[var(--radius-pill)] px-4 py-2 text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--duration-fast)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-focus)] ${
                checked
                  ? 'bg-[var(--color-accent)] text-[var(--color-bg-deep)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
            >
              <input
                type="radio"
                name="home-jobGroup"
                value={job}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(job)}
                aria-label={JOB_LABELS[job]}
                className="sr-only"
              />
              {JOB_LABELS[job]}
            </label>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onEdit}
        className="rounded-[var(--radius-pill)] border border-[var(--color-border-strong)] px-5 py-2 text-[length:var(--text-sm)] text-[var(--color-text-muted)] transition-colors duration-[var(--duration-fast)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
      >
        프로필 수정
      </button>
    </div>
  );
}
