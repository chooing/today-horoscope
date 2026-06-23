interface BirthdayInputProps {
  value: string;
  onChange: (value: string) => void;
  /** 선택 가능한 최대 날짜('YYYY-MM-DD'). 보통 오늘. */
  max?: string;
  id?: string;
  errorId?: string;
  invalid?: boolean;
}

/** 생일 입력 — 네이티브 date 컨트롤을 라벨과 연결한 제어 컴포넌트. */
export function BirthdayInput({
  value,
  onChange,
  max,
  id = 'birthday',
  errorId,
  invalid,
}: BirthdayInputProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[length:var(--text-sm)] text-[var(--color-text-muted)]">
        생일
      </label>
      <input
        id={id}
        type="date"
        value={value}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={errorId}
        className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[var(--color-text)] transition-colors duration-[var(--duration-fast)] [color-scheme:dark] hover:border-[var(--color-border-strong)] focus-visible:border-[var(--color-star)]"
      />
    </div>
  );
}
