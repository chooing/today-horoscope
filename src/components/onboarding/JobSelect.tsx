import { JOB_GROUPS, JOB_LABELS, type JobGroup } from '@/lib/jobs';

/** 각 직업군의 톤을 한 줄로 — 에디토리얼 캐릭터 부여. */
const JOB_TAGLINES: Record<JobGroup, string> = {
  planner: '우선순위와 이해관계자',
  developer: '집중과 디버깅',
  designer: '영감과 디테일',
};

interface JobSelectProps {
  value: JobGroup | '';
  onChange: (job: JobGroup) => void;
  name?: string;
  errorId?: string;
  /** 그룹의 접근성 레이블로 사용할 외부 요소 id. 없으면 자체 aria-label. */
  labelId?: string;
}

/**
 * 직업군 선택 — 네이티브 라디오를 세그먼트형 카드로 스타일링한다.
 * 네이티브 input을 쓰면 키보드 화살표 이동·포커스·체크 상태를 기본으로 얻는다.
 * input은 sr-only이므로 포커스 링은 :has(:focus-visible)로 카드(label)에 그린다.
 */
export function JobSelect({ value, onChange, name = 'jobGroup', errorId, labelId }: JobSelectProps) {
  return (
    <div
      role="radiogroup"
      aria-label={labelId ? undefined : '직업군'}
      aria-labelledby={labelId}
      aria-describedby={errorId}
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {JOB_GROUPS.map((job) => {
        const checked = value === job;
        return (
          <label
            key={job}
            className={`group relative flex cursor-pointer flex-col gap-1 rounded-[var(--radius-md)] border px-4 py-4 transition-[transform,border-color,background-color] duration-[var(--duration-normal)] ease-[var(--ease-out-expo)] hover:-translate-y-0.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-focus)] ${
              checked
                ? 'border-[var(--color-accent)] bg-[var(--color-surface-raised)] shadow-[var(--shadow-glow)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={job}
              checked={checked}
              onChange={() => onChange(job)}
              aria-label={JOB_LABELS[job]}
              className="sr-only"
            />
            <span
              className={`text-[length:var(--text-lead)] font-medium ${
                checked ? 'text-[var(--color-accent)]' : 'text-[var(--color-text)]'
              }`}
            >
              {JOB_LABELS[job]}
            </span>
            <span className="text-[length:var(--text-sm)] text-[var(--color-text-muted)]">
              {JOB_TAGLINES[job]}
            </span>
          </label>
        );
      })}
    </div>
  );
}
