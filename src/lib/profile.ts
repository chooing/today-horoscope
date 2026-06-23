/**
 * 프로필 도메인 — 사용자가 입력한 생일 + 직업군.
 * localStorage(신뢰 불가 경계)에서 읽고 쓰는 값의 검증/직렬화를 담당한다.
 * 별자리는 저장하지 않고 생일에서 파생한다 ([[zodiac]] 참고).
 */
import { z } from 'zod';
import { isJobGroup, type JobGroup } from './jobs';

/** localStorage에 프로필을 저장하는 키. */
export const STORAGE_KEY = 'horoscope.profile';

export interface Profile {
  birthday: string; // 'YYYY-MM-DD'
  jobGroup: JobGroup;
}

const BIRTHDAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * 'YYYY-MM-DD' 문자열을 로컬 타임존 기준 Date로 변환한다.
 * `new Date('YYYY-MM-DD')`는 UTC 자정으로 파싱되어 음수 타임존에서 하루 밀릴 수 있으므로
 * 연/월/일을 분해해 직접 구성한다.
 */
export function birthdayToDate(birthday: string): Date {
  const [year, month, day] = birthday.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** 'YYYY-MM-DD'가 실제 존재하는 달력 날짜인지 라운드트립으로 검증한다. */
function isRealCalendarDate(birthday: string): boolean {
  const [year, month, day] = birthday.split('-').map(Number);
  const date = birthdayToDate(birthday);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

const profileSchema = z.object({
  birthday: z
    .string()
    .regex(BIRTHDAY_PATTERN)
    .refine(isRealCalendarDate),
  jobGroup: z.custom<JobGroup>(isJobGroup),
});

/**
 * 임의의 구조화된 값을 검증된 Profile로 변환한다(폼 입력·외부 데이터 공용).
 * 형식·직업군·실제 달력 날짜를 모두 통과해야 하며, 실패 시 null(절대 throw 안 함).
 */
export function validateProfile(data: unknown): Profile | null {
  const result = profileSchema.safeParse(data);
  return result.success ? result.data : null;
}

/**
 * localStorage에서 읽은 원시 문자열을 검증된 Profile로 파싱한다.
 * 깨진 JSON·잘못된 직업군·잘못된 날짜는 모두 null을 반환한다(절대 throw 안 함).
 */
export function parseProfile(raw: string | null): Profile | null {
  if (raw === null) return null;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  return validateProfile(data);
}

/** Profile을 localStorage 저장용 문자열로 직렬화한다. */
export function serializeProfile(profile: Profile): string {
  return JSON.stringify(profile);
}
