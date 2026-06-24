/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import type { HoroscopeEntry } from '@/lib/horoscope.schema';
import { ZodiacBadge } from './ZodiacBadge';
import { HoroscopeCard } from './HoroscopeCard';

const entry: HoroscopeEntry = {
  sign: 'leo',
  job: 'developer',
  advice: '오늘은 집중의 흐름을 지키기 좋은 날입니다. 한 번에 한 문제만 붙잡으세요.',
  keyword: '집중',
  luckyItem: '커피',
};

describe('ZodiacBadge', () => {
  it('한국어 라벨을 노출하고 심볼은 장식(aria-hidden)으로 둔다', () => {
    const { container } = render(<ZodiacBadge sign="leo" />);

    expect(screen.getByText('사자자리')).toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('♌');
  });

  it('showLabel=false여도 스크린리더용 별자리 이름은 남긴다', () => {
    render(<ZodiacBadge sign="leo" showLabel={false} />);

    expect(screen.getByText('사자자리')).toHaveClass('sr-only');
  });
});

describe('HoroscopeCard', () => {
  it('별자리·조언·키워드를 렌더한다', () => {
    render(<HoroscopeCard entry={entry} />);

    expect(screen.getByText('사자자리')).toBeInTheDocument();
    expect(screen.getByText(entry.advice)).toBeInTheDocument();
    expect(screen.getByText('집중')).toBeInTheDocument();
  });

  it('active일 때 "내 별자리" 표시와 aria-current를 단다', () => {
    render(<HoroscopeCard entry={entry} active />);

    expect(screen.getByText('내 별자리')).toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveAttribute('aria-current', 'true');
  });

  it('비활성일 때 aria-current가 없다', () => {
    render(<HoroscopeCard entry={entry} />);

    expect(screen.getByRole('article')).not.toHaveAttribute('aria-current');
    expect(screen.queryByText('내 별자리')).not.toBeInTheDocument();
  });
});
