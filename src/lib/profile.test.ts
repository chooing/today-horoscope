import { getZodiacSign } from './zodiac';
import {
  STORAGE_KEY,
  birthdayToDate,
  parseProfile,
  serializeProfile,
  validateProfile,
  type Profile,
} from './profile';

describe('profile', () => {
  it('uses a stable localStorage key', () => {
    expect(STORAGE_KEY).toBe('horoscope.profile');
  });

  describe('parseProfile', () => {
    it('returns null for null input', () => {
      expect(parseProfile(null)).toBeNull();
    });

    it('returns null for empty or broken JSON', () => {
      expect(parseProfile('')).toBeNull();
      expect(parseProfile('{not json')).toBeNull();
      expect(parseProfile('"a string"')).toBeNull();
    });

    it('returns null for an unknown job group', () => {
      const raw = JSON.stringify({ birthday: '1990-03-21', jobGroup: 'manager' });
      expect(parseProfile(raw)).toBeNull();
    });

    it('returns null for a malformed date string', () => {
      expect(parseProfile(JSON.stringify({ birthday: '1990/03/21', jobGroup: 'planner' }))).toBeNull();
      expect(parseProfile(JSON.stringify({ birthday: '1990-3-21', jobGroup: 'planner' }))).toBeNull();
    });

    it('returns null for a non-existent calendar date', () => {
      expect(parseProfile(JSON.stringify({ birthday: '2026-02-30', jobGroup: 'planner' }))).toBeNull();
      expect(parseProfile(JSON.stringify({ birthday: '2026-13-01', jobGroup: 'planner' }))).toBeNull();
    });

    it('returns the profile for valid input', () => {
      const raw = JSON.stringify({ birthday: '1990-03-21', jobGroup: 'developer' });
      expect(parseProfile(raw)).toEqual({ birthday: '1990-03-21', jobGroup: 'developer' });
    });
  });

  describe('validateProfile', () => {
    it('returns the profile for a valid structured input', () => {
      expect(validateProfile({ birthday: '1990-03-21', jobGroup: 'planner' })).toEqual({
        birthday: '1990-03-21',
        jobGroup: 'planner',
      });
    });

    it('returns null for missing fields, bad job group, or impossible date', () => {
      expect(validateProfile({})).toBeNull();
      expect(validateProfile({ birthday: '', jobGroup: 'developer' })).toBeNull();
      expect(validateProfile({ birthday: '1990-03-21', jobGroup: '' })).toBeNull();
      expect(validateProfile({ birthday: '2026-02-30', jobGroup: 'designer' })).toBeNull();
    });
  });

  describe('serializeProfile', () => {
    it('round-trips through parseProfile', () => {
      const profile: Profile = { birthday: '1988-12-22', jobGroup: 'designer' };
      expect(parseProfile(serializeProfile(profile))).toEqual(profile);
    });
  });

  describe('birthdayToDate', () => {
    it('builds a local Date from year/month/day parts', () => {
      const date = birthdayToDate('2026-03-21');
      expect(date.getFullYear()).toBe(2026);
      expect(date.getMonth()).toBe(2); // 0-indexed March
      expect(date.getDate()).toBe(21);
    });

    it('derives the correct zodiac sign without timezone drift', () => {
      expect(getZodiacSign(birthdayToDate('2026-03-21'))).toBe('aries');
      expect(getZodiacSign(birthdayToDate('1988-12-22'))).toBe('capricorn');
    });
  });
});
