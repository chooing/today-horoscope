/**
 * 홈 화면 표시 로직 — 운세 세트를 내 별자리(hero)와 나머지(rest)로 분리한다.
 * SDK/캐시/React에 의존하지 않는 순수 모듈이라 단위 테스트가 자유롭게 import한다.
 */
import type { HoroscopeEntry, HoroscopeSet } from './horoscope.schema';
import type { ZodiacSign } from './zodiac';

export interface SplitHoroscope {
  /** 내 별자리의 운세 한 건(상단 Hero). */
  hero: HoroscopeEntry;
  /** 내 별자리를 제외한 나머지(원본 순서 보존). */
  rest: HoroscopeEntry[];
}

/**
 * 운세 세트를 내 별자리(hero)와 나머지(rest)로 분리한다.
 * 세트는 항상 12별자리를 한 번씩 포함하므로 mySign은 정확히 한 건 매칭된다.
 * @throws mySign이 세트에 없을 때(상위 데이터 계약 위반 방어)
 */
export function splitHoroscopeSet(set: HoroscopeSet, mySign: ZodiacSign): SplitHoroscope {
  const hero = set.find((entry) => entry.sign === mySign);
  if (!hero) {
    throw new Error(`운세 세트에 '${mySign}' 별자리가 없습니다.`);
  }
  const rest = set.filter((entry) => entry.sign !== mySign);
  return { hero, rest };
}
