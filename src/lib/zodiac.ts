/**
 * 별자리 도메인 — 12 서양 별자리.
 * 생일(월/일)로부터 별자리를 파생하는 순수 함수와 라벨/심볼 테이블.
 */
export const ZODIAC_SIGNS = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const;

export type ZodiacSign = (typeof ZODIAC_SIGNS)[number];

export const ZODIAC_LABELS: Record<ZodiacSign, string> = {
  aries: '양자리',
  taurus: '황소자리',
  gemini: '쌍둥이자리',
  cancer: '게자리',
  leo: '사자자리',
  virgo: '처녀자리',
  libra: '천칭자리',
  scorpio: '전갈자리',
  sagittarius: '사수자리',
  capricorn: '염소자리',
  aquarius: '물병자리',
  pisces: '물고기자리',
};

export const ZODIAC_SYMBOLS: Record<ZodiacSign, string> = {
  aries: '♈',
  taurus: '♉',
  gemini: '♊',
  cancer: '♋',
  leo: '♌',
  virgo: '♍',
  libra: '♎',
  scorpio: '♏',
  sagittarius: '♐',
  capricorn: '♑',
  aquarius: '♒',
  pisces: '♓',
};

/**
 * 각 별자리의 시작일. `[month, day]` (month: 1-12).
 * 한 별자리는 자신의 시작일부터 다음 별자리 시작일 직전까지.
 * 염소자리(12/22 시작)는 연을 넘어 1/19까지 이어진다.
 */
const SIGN_START: ReadonlyArray<{ sign: ZodiacSign; month: number; day: number }> = [
  { sign: 'capricorn', month: 12, day: 22 },
  { sign: 'aquarius', month: 1, day: 20 },
  { sign: 'pisces', month: 2, day: 19 },
  { sign: 'aries', month: 3, day: 21 },
  { sign: 'taurus', month: 4, day: 20 },
  { sign: 'gemini', month: 5, day: 21 },
  { sign: 'cancer', month: 6, day: 22 },
  { sign: 'leo', month: 7, day: 23 },
  { sign: 'virgo', month: 8, day: 23 },
  { sign: 'libra', month: 9, day: 23 },
  { sign: 'scorpio', month: 10, day: 24 },
  { sign: 'sagittarius', month: 11, day: 23 },
];

/** 생일 Date(로컬 월/일 기준)로부터 별자리를 반환한다. */
export function getZodiacSign(date: Date): ZodiacSign {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  // 월/일을 비교 가능한 단일 정수로 변환 (MMDD).
  const md = month * 100 + day;

  // 염소자리는 연을 넘는다(12/22~1/19). 두 끝 구간을 먼저 처리한다.
  if (md >= 1222 || (md >= 101 && md <= 119)) return 'capricorn';

  // 나머지(1/20~12/21)는 시작일이 큰 별자리부터 내려오며 첫 매칭을 채택.
  for (let i = SIGN_START.length - 1; i >= 0; i--) {
    const { sign, month: m, day: dd } = SIGN_START[i];
    if (md >= m * 100 + dd) return sign;
  }

  // 도달 불가(위 가드가 연초/연말을 처리). 안전망.
  return 'capricorn';
}
