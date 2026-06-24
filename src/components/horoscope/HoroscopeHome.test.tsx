/**
 * @jest-environment jsdom
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ZODIAC_SIGNS } from '@/lib/zodiac';
import type { HoroscopeSet } from '@/lib/horoscope.schema';
import type { JobGroup } from '@/lib/jobs';
import type { Profile } from '@/lib/profile';
import { HoroscopeHome } from './HoroscopeHome';

function buildSet(job: JobGroup): HoroscopeSet {
  return ZODIAC_SIGNS.map((sign) => ({
    sign,
    job,
    advice: `${job}-${sign} 조언입니다.`,
    keyword: `kw-${job}`,
    luckyItem: '커피',
  }));
}

function mockFetchOk() {
  return jest.fn((input: RequestInfo | URL) => {
    const url = String(input);
    const job = (new URL(url, 'http://localhost').searchParams.get('job') ?? 'developer') as JobGroup;
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(buildSet(job)),
    } as Response);
  });
}

const profile: Profile = { birthday: '1990-08-10', jobGroup: 'developer' }; // 사자자리

afterEach(() => {
  jest.restoreAllMocks();
});

describe('HoroscopeHome', () => {
  it('스켈레톤을 먼저 보여준 뒤 내 별자리 Hero를 렌더한다', async () => {
    global.fetch = mockFetchOk();

    render(<HoroscopeHome profile={profile} onJobChange={() => {}} onEdit={() => {}} />);

    expect(screen.getByRole('status')).toHaveTextContent('운세를 불러오는 중');

    // 1990-08-10 → 사자자리 Hero
    expect(await screen.findByRole('heading', { name: '사자자리' })).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith(
      '/api/horoscope?job=developer',
      expect.objectContaining({ signal: expect.anything() }),
    );
  });

  it('직업군을 바꾸면 새 직업군으로 다시 fetch한다', async () => {
    const fetchMock = mockFetchOk();
    global.fetch = fetchMock;
    const onJobChange = jest.fn();

    render(<HoroscopeHome profile={profile} onJobChange={onJobChange} onEdit={() => {}} />);
    await screen.findByRole('heading', { name: '사자자리' });

    await userEvent.click(screen.getByRole('radio', { name: '디자이너' }));

    // onJobChange는 상위(useProfile)에 위임 — 영속화 후 profile prop이 갱신되며 재fetch된다.
    expect(onJobChange).toHaveBeenCalledWith('designer');
  });

  it('새 직업군 프로필로 리렌더되면 그 직업군 운세를 fetch한다', async () => {
    const fetchMock = mockFetchOk();
    global.fetch = fetchMock;

    const { rerender } = render(
      <HoroscopeHome profile={profile} onJobChange={() => {}} onEdit={() => {}} />,
    );
    await screen.findByRole('heading', { name: '사자자리' });

    rerender(
      <HoroscopeHome
        profile={{ ...profile, jobGroup: 'designer' }}
        onJobChange={() => {}}
        onEdit={() => {}}
      />,
    );

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/horoscope?job=designer',
        expect.objectContaining({ signal: expect.anything() }),
      ),
    );
  });

  it('fetch 실패 시 에러 메시지를 보여준다', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) } as Response),
    );

    render(<HoroscopeHome profile={profile} onJobChange={() => {}} onEdit={() => {}} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('불러오지 못했어요');
  });
});
