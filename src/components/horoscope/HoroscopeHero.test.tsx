/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { ZODIAC_SIGNS } from '@/lib/zodiac';
import type { HoroscopeEntry, HoroscopeSet } from '@/lib/horoscope.schema';
import { HoroscopeHero } from './HoroscopeHero';
import { HoroscopeList } from './HoroscopeList';

const heroEntry: HoroscopeEntry = {
  sign: 'leo',
  job: 'planner',
  advice: '오늘은 우선순위를 다시 정리하기 좋은 날입니다. 가장 중요한 한 가지부터 끝내세요.',
  keyword: '우선순위',
  luckyItem: '검은 노트',
};

function buildSet(): HoroscopeSet {
  return ZODIAC_SIGNS.map((sign) => ({
    sign,
    job: 'planner' as const,
    advice: `${sign} 조언`,
    keyword: '정렬',
    luckyItem: '파란 펜',
  }));
}

describe('HoroscopeHero', () => {
  it('전체 조언·키워드·행운의 아이템·직업군을 노출한다', () => {
    render(<HoroscopeHero entry={heroEntry} jobGroup="planner" />);

    expect(screen.getByRole('heading', { name: '사자자리' })).toBeInTheDocument();
    expect(screen.getByText(heroEntry.advice)).toBeInTheDocument();
    expect(screen.getByText('우선순위')).toBeInTheDocument();
    expect(screen.getByText('검은 노트')).toBeInTheDocument();
    expect(screen.getByText(/기획자/)).toBeInTheDocument();
  });
});

describe('HoroscopeList', () => {
  it('12개 카드를 렌더하고 내 별자리만 활성으로 표시한다', () => {
    render(<HoroscopeList entries={buildSet()} mySign="leo" />);

    expect(screen.getAllByRole('listitem')).toHaveLength(12);

    const activeCards = screen
      .getAllByRole('article')
      .filter((el) => el.getAttribute('aria-current') === 'true');
    expect(activeCards).toHaveLength(1);
    expect(screen.getByText('내 별자리')).toBeInTheDocument();
  });
});
