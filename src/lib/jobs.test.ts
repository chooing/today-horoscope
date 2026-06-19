import { JOB_GROUPS, JOB_LABELS, isJobGroup } from './jobs';

describe('jobs', () => {
  it('exposes exactly three job groups', () => {
    expect(JOB_GROUPS).toEqual(['planner', 'developer', 'designer']);
  });

  it('maps each job group to a Korean label', () => {
    expect(JOB_LABELS.planner).toBe('기획자');
    expect(JOB_LABELS.developer).toBe('개발자');
    expect(JOB_LABELS.designer).toBe('디자이너');
  });

  it('has a label for every job group', () => {
    for (const job of JOB_GROUPS) {
      expect(typeof JOB_LABELS[job]).toBe('string');
      expect(JOB_LABELS[job].length).toBeGreaterThan(0);
    }
  });

  describe('isJobGroup', () => {
    it('returns true for valid job groups', () => {
      expect(isJobGroup('planner')).toBe(true);
      expect(isJobGroup('developer')).toBe(true);
      expect(isJobGroup('designer')).toBe(true);
    });

    it('returns false for unknown or non-string values', () => {
      expect(isJobGroup('manager')).toBe(false);
      expect(isJobGroup('')).toBe(false);
      expect(isJobGroup(null)).toBe(false);
      expect(isJobGroup(undefined)).toBe(false);
      expect(isJobGroup(42)).toBe(false);
    });
  });
});
