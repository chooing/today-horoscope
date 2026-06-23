import { ZODIAC_SIGNS } from './zodiac';
import type { HoroscopeEntry } from './horoscope.schema';
import { getFallbackHoroscopes } from './fallback';

// @anthropic-ai/sdk 모킹 — 실제 네트워크 호출 없이 생성/실패 경로를 검증한다.
// (imports가 const 위로 호이스팅되므로 mock 함수는 팩토리 내부에서 만들고 생성자에 매달아 노출한다.)
jest.mock('@anthropic-ai/sdk', () => {
  const create = jest.fn();
  const ctor = jest.fn(() => ({ messages: { create } })) as jest.Mock & { create: jest.Mock };
  ctor.create = create;
  return { __esModule: true, default: ctor };
});

// 'use cache'/cacheLife는 Next 런타임 전용이라 jest에서 no-op 처리(코어만 테스트).
jest.mock('next/cache', () => ({ cacheLife: jest.fn() }));

import Anthropic from '@anthropic-ai/sdk';
import { generateHoroscopesForJob } from './horoscope';

const mockConstructor = Anthropic as unknown as jest.Mock & { create: jest.Mock };
const mockCreate = mockConstructor.create;

const DATE_KEY = '2026-06-23';

function validEntries(job: 'developer'): HoroscopeEntry[] {
  return ZODIAC_SIGNS.map((sign) => ({
    sign,
    job,
    advice: '오늘은 좋은 흐름입니다. 차분히 한 걸음씩 나아가세요.',
    keyword: '집중',
    luckyItem: '커피',
  }));
}

function textResponse(text: string) {
  return { content: [{ type: 'text', text }] };
}

describe('generateHoroscopesForJob', () => {
  const originalKey = process.env.ANTHROPIC_API_KEY;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.ANTHROPIC_API_KEY = 'test-key';
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = originalKey;
  });

  it('returns fallback and never touches the SDK when the API key is missing', async () => {
    delete process.env.ANTHROPIC_API_KEY;

    const result = await generateHoroscopesForJob(DATE_KEY, 'developer');

    expect(result).toEqual(getFallbackHoroscopes('developer'));
    expect(mockConstructor).not.toHaveBeenCalled();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('returns the generated set on a valid response', async () => {
    const entries = validEntries('developer');
    mockCreate.mockResolvedValue(textResponse(JSON.stringify(entries)));

    const result = await generateHoroscopesForJob(DATE_KEY, 'developer');

    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(result).toEqual(entries);
    expect(new Set(result.map((e) => e.sign)).size).toBe(12);
  });

  it('tolerates a ```json fenced response', async () => {
    const entries = validEntries('developer');
    mockCreate.mockResolvedValue(textResponse('```json\n' + JSON.stringify(entries) + '\n```'));

    const result = await generateHoroscopesForJob(DATE_KEY, 'developer');

    expect(result).toEqual(entries);
  });

  it('falls back when the response is not JSON', async () => {
    mockCreate.mockResolvedValue(textResponse('죄송하지만 도와드릴 수 없습니다.'));

    const result = await generateHoroscopesForJob(DATE_KEY, 'developer');

    expect(result).toEqual(getFallbackHoroscopes('developer'));
  });

  it('falls back when the set has fewer than 12 entries', async () => {
    const entries = validEntries('developer').slice(0, 11);
    mockCreate.mockResolvedValue(textResponse(JSON.stringify(entries)));

    const result = await generateHoroscopesForJob(DATE_KEY, 'developer');

    expect(result).toEqual(getFallbackHoroscopes('developer'));
  });

  it('falls back when a sign is duplicated (incomplete coverage)', async () => {
    const entries = validEntries('developer');
    entries[1] = { ...entries[0] }; // 12개지만 한 별자리 중복 → 커버리지 미달
    mockCreate.mockResolvedValue(textResponse(JSON.stringify(entries)));

    const result = await generateHoroscopesForJob(DATE_KEY, 'developer');

    expect(result).toEqual(getFallbackHoroscopes('developer'));
  });

  it('falls back when an entry job does not match the requested job', async () => {
    const entries = validEntries('developer');
    entries[0] = { ...entries[0], job: 'planner' };
    mockCreate.mockResolvedValue(textResponse(JSON.stringify(entries)));

    const result = await generateHoroscopesForJob(DATE_KEY, 'developer');

    expect(result).toEqual(getFallbackHoroscopes('developer'));
  });

  it('falls back when the SDK call throws', async () => {
    mockCreate.mockRejectedValue(new Error('429 rate limited'));

    const result = await generateHoroscopesForJob(DATE_KEY, 'developer');

    expect(result).toEqual(getFallbackHoroscopes('developer'));
  });
});
