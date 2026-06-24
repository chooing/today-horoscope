import { ZODIAC_SIGNS } from './zodiac';
import type { HoroscopeSet } from './horoscope.schema';
import { splitHoroscopeSet } from './horoscope-view';

/** 12별자리 전체를 한 직업군으로 채운 결정적 테스트 세트. */
function buildSet(): HoroscopeSet {
  return ZODIAC_SIGNS.map((sign) => ({
    sign,
    job: 'developer' as const,
    advice: `${sign} 조언`,
    keyword: '집중',
    luckyItem: '커피',
  }));
}

describe('splitHoroscopeSet', () => {
  it('내 별자리를 hero로, 나머지 11건을 rest로 분리한다', () => {
    const set = buildSet();

    const { hero, rest } = splitHoroscopeSet(set, 'leo');

    expect(hero.sign).toBe('leo');
    expect(rest).toHaveLength(11);
    expect(rest.some((entry) => entry.sign === 'leo')).toBe(false);
  });

  it('rest는 hero를 제외한 원본 순서를 보존한다', () => {
    const set = buildSet();

    const { rest } = splitHoroscopeSet(set, 'leo');

    const expected = ZODIAC_SIGNS.filter((sign) => sign !== 'leo');
    expect(rest.map((entry) => entry.sign)).toEqual(expected);
  });

  it('연 경계 별자리(capricorn)도 정확히 분리한다', () => {
    const set = buildSet();

    const { hero, rest } = splitHoroscopeSet(set, 'capricorn');

    expect(hero.sign).toBe('capricorn');
    expect(rest).toHaveLength(11);
  });

  it('내 별자리가 세트에 없으면 throw한다(방어)', () => {
    const malformed = buildSet().filter((entry) => entry.sign !== 'leo');

    expect(() => splitHoroscopeSet(malformed, 'leo')).toThrow();
  });
});
