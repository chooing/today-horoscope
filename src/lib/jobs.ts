/**
 * 직업군 도메인 — 기획자 / 개발자 / 디자이너.
 * 운세 조언의 톤과 캐시 키를 결정하는 기준값.
 */
export const JOB_GROUPS = ['planner', 'developer', 'designer'] as const;

export type JobGroup = (typeof JOB_GROUPS)[number];

export const JOB_LABELS: Record<JobGroup, string> = {
  planner: '기획자',
  developer: '개발자',
  designer: '디자이너',
};

/** 외부 입력(localStorage, URL 등)이 유효한 직업군인지 검증한다. */
export function isJobGroup(value: unknown): value is JobGroup {
  return typeof value === 'string' && (JOB_GROUPS as readonly string[]).includes(value);
}
