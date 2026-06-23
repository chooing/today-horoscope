'use client';

import { useState, type FormEvent } from 'react';
import { type JobGroup } from '@/lib/jobs';
import { birthdayToDate, validateProfile, type Profile } from '@/lib/profile';
import { BirthdayInput } from './BirthdayInput';
import { JobSelect } from './JobSelect';

interface ProfileFormProps {
  /** 수정 모드일 때 기존 값으로 프리필. */
  initial?: Profile;
  onSubmit: (profile: Profile) => void;
  onCancel?: () => void;
  submitLabel?: string;
}

interface FieldErrors {
  birthday?: string;
  jobGroup?: string;
}

/** 로컬 자정 기준 오늘 'YYYY-MM-DD'. date input의 max로 사용. */
function todayString(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function startOfToday(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

/**
 * 온보딩 입력 폼 — 생일 + 직업군. 순수(presentational): 상태는 자체 보유하지만
 * 저장은 onSubmit 콜백에 위임한다. 검증은 @/lib/profile의 validateProfile을 재사용한다.
 */
export function ProfileForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = '오늘의 운세 시작하기',
}: ProfileFormProps) {
  const [birthday, setBirthday] = useState(initial?.birthday ?? '');
  const [jobGroup, setJobGroup] = useState<JobGroup | ''>(initial?.jobGroup ?? '');
  const [errors, setErrors] = useState<FieldErrors>({});

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: FieldErrors = {};

    if (!birthday) {
      next.birthday = '생일을 입력해주세요.';
    } else if (birthdayToDate(birthday) > startOfToday()) {
      next.birthday = '생일은 미래일 수 없어요.';
    }

    if (!jobGroup) {
      next.jobGroup = '직업군을 선택해주세요.';
    }

    // 최종 검증은 도메인 스키마 재사용. date 미지원 브라우저의 텍스트 폴백 등으로
    // 달력상 불가능한 날짜가 들어온 경우를 여기서 잡는다.
    const profile = next.birthday || next.jobGroup ? null : validateProfile({ birthday, jobGroup });
    if (!next.birthday && !next.jobGroup && !profile) {
      next.birthday = '올바른 생일을 입력해주세요.';
    }

    if (next.birthday || next.jobGroup) {
      setErrors(next);
      return;
    }

    setErrors({});
    onSubmit(profile as Profile);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <BirthdayInput
          value={birthday}
          onChange={setBirthday}
          max={todayString()}
          invalid={Boolean(errors.birthday)}
          errorId={errors.birthday ? 'birthday-error' : undefined}
        />
        {errors.birthday && (
          <p id="birthday-error" role="alert" className="text-[length:var(--text-sm)] text-[var(--color-danger)]">
            {errors.birthday}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <span id="jobgroup-label" className="text-[length:var(--text-sm)] text-[var(--color-text-muted)]">
          직업군
        </span>
        <JobSelect
          value={jobGroup}
          onChange={setJobGroup}
          labelId="jobgroup-label"
          errorId={errors.jobGroup ? 'jobgroup-error' : undefined}
        />
        {errors.jobGroup && (
          <p id="jobgroup-error" role="alert" className="text-[length:var(--text-sm)] text-[var(--color-danger)]">
            {errors.jobGroup}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row-reverse">
        <button
          type="submit"
          className="rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-7 py-3 font-medium text-[var(--color-bg-deep)] transition-[transform,background-color] duration-[var(--duration-normal)] ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-[var(--color-accent-strong)] active:translate-y-0"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-[var(--radius-pill)] border border-[var(--color-border)] px-7 py-3 text-[var(--color-text-muted)] transition-colors duration-[var(--duration-fast)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]"
          >
            취소
          </button>
        )}
      </div>
    </form>
  );
}
