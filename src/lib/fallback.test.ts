import { ZODIAC_SIGNS } from './zodiac';
import { JOB_GROUPS } from './jobs';
import { horoscopeEntrySchema } from './horoscope.schema';
import { getFallbackHoroscopes } from './fallback';

describe('getFallbackHoroscopes', () => {
  it.each(JOB_GROUPS)('returns 12 entries for job "%s"', (job) => {
    expect(getFallbackHoroscopes(job)).toHaveLength(12);
  });

  it.each(JOB_GROUPS)('covers all 12 signs exactly once for job "%s"', (job) => {
    const signs = getFallbackHoroscopes(job).map((entry) => entry.sign);
    expect(new Set(signs).size).toBe(12);
    expect([...signs].sort()).toEqual([...ZODIAC_SIGNS].sort());
  });

  it.each(JOB_GROUPS)('every entry passes the schema and is tagged with job "%s"', (job) => {
    for (const entry of getFallbackHoroscopes(job)) {
      expect(horoscopeEntrySchema.safeParse(entry).success).toBe(true);
      expect(entry.job).toBe(job);
    }
  });

  it('produces 36 valid entries across all 3 job groups', () => {
    const all = JOB_GROUPS.flatMap((job) => getFallbackHoroscopes(job));
    expect(all).toHaveLength(36);
    expect(all.every((entry) => horoscopeEntrySchema.safeParse(entry).success)).toBe(true);
  });
});
