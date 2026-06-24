import { ZODIAC_SIGNS } from './zodiac';
import { JOB_GROUPS } from './jobs';
import {
  horoscopeEntrySchema,
  horoscopeSetSchema,
  type HoroscopeEntry,
} from './horoscope.schema';

const validEntry: HoroscopeEntry = {
  sign: 'aries',
  job: 'developer',
  advice: '오늘은 집중이 잘 되는 날입니다. 어려운 버그도 차분히 풀어보세요.',
  keyword: '집중',
  luckyItem: '블랙 커피',
};

describe('horoscopeEntrySchema', () => {
  it('accepts a fully valid entry', () => {
    const result = horoscopeEntrySchema.safeParse(validEntry);
    expect(result.success).toBe(true);
  });

  it('rejects an unknown sign', () => {
    const result = horoscopeEntrySchema.safeParse({ ...validEntry, sign: 'ophiuchus' });
    expect(result.success).toBe(false);
  });

  it('rejects an unknown job', () => {
    const result = horoscopeEntrySchema.safeParse({ ...validEntry, job: 'manager' });
    expect(result.success).toBe(false);
  });

  it.each(['advice', 'keyword', 'luckyItem'] as const)('rejects an empty %s', (field) => {
    const result = horoscopeEntrySchema.safeParse({ ...validEntry, [field]: '' });
    expect(result.success).toBe(false);
  });

  it('rejects a missing field', () => {
    const { keyword, ...withoutKeyword } = validEntry;
    void keyword;
    const result = horoscopeEntrySchema.safeParse(withoutKeyword);
    expect(result.success).toBe(false);
  });

  it('rejects a wrong field type', () => {
    const result = horoscopeEntrySchema.safeParse({ ...validEntry, advice: 123 });
    expect(result.success).toBe(false);
  });
});

describe('horoscopeSetSchema', () => {
  const fullSet: HoroscopeEntry[] = ZODIAC_SIGNS.map((sign) => ({
    ...validEntry,
    sign,
  }));

  it('accepts an array of exactly 12 valid entries', () => {
    const result = horoscopeSetSchema.safeParse(fullSet);
    expect(result.success).toBe(true);
  });

  it('rejects an array of fewer than 12 entries', () => {
    const result = horoscopeSetSchema.safeParse(fullSet.slice(0, 11));
    expect(result.success).toBe(false);
  });

  it('rejects an array of more than 12 entries', () => {
    const result = horoscopeSetSchema.safeParse([...fullSet, validEntry]);
    expect(result.success).toBe(false);
  });

  it('rejects when an inner entry is invalid', () => {
    const broken = [...fullSet];
    broken[0] = { ...validEntry, keyword: '' };
    const result = horoscopeSetSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });
});

describe('domain enums', () => {
  it('has 12 zodiac signs and 3 job groups', () => {
    expect(ZODIAC_SIGNS).toHaveLength(12);
    expect(JOB_GROUPS).toHaveLength(3);
  });
});
