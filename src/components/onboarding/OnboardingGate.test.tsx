/**
 * @jest-environment jsdom
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { STORAGE_KEY, serializeProfile } from '@/lib/profile';
import { ZODIAC_SIGNS } from '@/lib/zodiac';
import type { HoroscopeSet } from '@/lib/horoscope.schema';
import type { JobGroup } from '@/lib/jobs';
import { OnboardingGate } from './OnboardingGate';

function buildSet(job: JobGroup): HoroscopeSet {
  return ZODIAC_SIGNS.map((sign) => ({
    sign,
    job,
    advice: `${sign} 조언입니다.`,
    keyword: '키워드',
    luckyItem: '커피',
  }));
}

beforeEach(() => {
  // HoroscopeHome이 마운트 시 /api/horoscope를 호출하므로 fallback 세트로 모킹한다.
  global.fetch = jest.fn((input: RequestInfo | URL) => {
    const job = (new URL(String(input), 'http://localhost').searchParams.get('job') ??
      'developer') as JobGroup;
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(buildSet(job)),
    } as Response);
  });
});

afterEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

describe('OnboardingGate', () => {
  it('shows the onboarding form on first visit (no stored profile)', async () => {
    render(<OnboardingGate />);

    await waitFor(() => expect(screen.getByLabelText('생일')).toBeInTheDocument());
    expect(screen.queryByText('수정하기')).not.toBeInTheDocument();
  });

  it('shows the horoscope home with the derived zodiac as Hero when a profile is stored', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      serializeProfile({ birthday: '1988-12-22', jobGroup: 'designer' }),
    );
    render(<OnboardingGate />);

    // 1988-12-22 → 염소자리 Hero, 직업군 디자이너.
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: '염소자리' })).toBeInTheDocument(),
    );
    expect(screen.getByRole('radio', { name: '디자이너' })).toBeChecked();
    expect(screen.getByRole('button', { name: '프로필 수정' })).toBeInTheDocument();
  });

  it('switches to an editable form when "프로필 수정" is clicked', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      serializeProfile({ birthday: '1995-07-15', jobGroup: 'planner' }),
    );
    render(<OnboardingGate />);

    await userEvent.click(await screen.findByRole('button', { name: '프로필 수정' }));

    expect(screen.getByLabelText('생일')).toHaveValue('1995-07-15');
    expect(screen.getByRole('radio', { name: '기획자' })).toBeChecked();
  });
});
