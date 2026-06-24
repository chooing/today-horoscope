/**
 * 운세 출력 스키마 — Claude 생성 결과 검증 + 화면 데이터 타입.
 * SDK / 캐시에 의존하지 않는 순수 모듈이라 fallback·테스트가 자유롭게 import한다.
 */
import { z } from 'zod';
import { ZODIAC_SIGNS } from './zodiac';
import { JOB_GROUPS } from './jobs';

/** 한 별자리 × 한 직업군의 운세 한 건. */
export const horoscopeEntrySchema = z.object({
  sign: z.enum(ZODIAC_SIGNS),
  job: z.enum(JOB_GROUPS),
  advice: z.string().min(1), // 2~3 한국어 문장
  keyword: z.string().min(1), // 한 단어
  luckyItem: z.string().min(1),
});

export type HoroscopeEntry = z.infer<typeof horoscopeEntrySchema>;

/** 한 직업군의 12별자리 전체. 정확히 12건이어야 한다(별자리 커버리지는 호출부에서 재검증). */
export const horoscopeSetSchema = z.array(horoscopeEntrySchema).length(12);

export type HoroscopeSet = HoroscopeEntry[];
