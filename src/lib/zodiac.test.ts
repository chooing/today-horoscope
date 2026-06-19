import {
  ZODIAC_SIGNS,
  ZODIAC_LABELS,
  ZODIAC_SYMBOLS,
  getZodiacSign,
} from './zodiac';

// Build a local Date for a given month (1-12) and day.
const d = (month: number, day: number) => new Date(2023, month - 1, day);

describe('zodiac constants', () => {
  it('exposes 12 signs', () => {
    expect(ZODIAC_SIGNS).toHaveLength(12);
  });

  it('has a Korean label and symbol for every sign', () => {
    for (const sign of ZODIAC_SIGNS) {
      expect(typeof ZODIAC_LABELS[sign]).toBe('string');
      expect(ZODIAC_LABELS[sign].length).toBeGreaterThan(0);
      expect(typeof ZODIAC_SYMBOLS[sign]).toBe('string');
      expect(ZODIAC_SYMBOLS[sign].length).toBeGreaterThan(0);
    }
  });
});

describe('getZodiacSign', () => {
  it('maps representative dates to the correct sign', () => {
    expect(getZodiacSign(d(4, 1))).toBe('aries');
    expect(getZodiacSign(d(5, 1))).toBe('taurus');
    expect(getZodiacSign(d(6, 1))).toBe('gemini');
    expect(getZodiacSign(d(7, 1))).toBe('cancer');
    expect(getZodiacSign(d(8, 1))).toBe('leo');
    expect(getZodiacSign(d(9, 1))).toBe('virgo');
    expect(getZodiacSign(d(10, 1))).toBe('libra');
    expect(getZodiacSign(d(11, 1))).toBe('scorpio');
    expect(getZodiacSign(d(12, 1))).toBe('sagittarius');
    expect(getZodiacSign(d(1, 1))).toBe('capricorn');
    expect(getZodiacSign(d(2, 1))).toBe('aquarius');
    expect(getZodiacSign(d(3, 1))).toBe('pisces');
  });

  describe('boundary dates (start/end of each sign)', () => {
    it('Aries 3/21–4/19', () => {
      expect(getZodiacSign(d(3, 20))).toBe('pisces');
      expect(getZodiacSign(d(3, 21))).toBe('aries');
      expect(getZodiacSign(d(4, 19))).toBe('aries');
      expect(getZodiacSign(d(4, 20))).toBe('taurus');
    });

    it('Capricorn wraps across the year 12/22–1/19', () => {
      expect(getZodiacSign(d(12, 21))).toBe('sagittarius');
      expect(getZodiacSign(d(12, 22))).toBe('capricorn');
      expect(getZodiacSign(d(1, 19))).toBe('capricorn');
      expect(getZodiacSign(d(1, 20))).toBe('aquarius');
    });

    it('Cancer 6/22–7/22', () => {
      expect(getZodiacSign(d(6, 21))).toBe('gemini');
      expect(getZodiacSign(d(6, 22))).toBe('cancer');
      expect(getZodiacSign(d(7, 22))).toBe('cancer');
      expect(getZodiacSign(d(7, 23))).toBe('leo');
    });
  });
});
