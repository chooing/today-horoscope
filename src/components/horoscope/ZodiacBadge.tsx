import { ZODIAC_LABELS, ZODIAC_SYMBOLS, type ZodiacSign } from '@/lib/zodiac';

interface ZodiacBadgeProps {
  sign: ZodiacSign;
  /** 'lg'는 Hero용 큰 심볼, 'sm'은 목록 카드용. */
  size?: 'sm' | 'lg';
  /** 한국어 별자리 이름을 심볼 옆에 함께 노출할지. */
  showLabel?: boolean;
}

/**
 * 별자리 심볼(+선택적 라벨) — 심볼은 장식이라 aria-hidden, 접근 가능한 텍스트는 라벨이 담당한다.
 * 라벨을 숨길 때는 심볼에 sr-only 텍스트를 붙여 스크린리더에서도 별자리를 식별할 수 있게 한다.
 */
export function ZodiacBadge({ sign, size = 'sm', showLabel = true }: ZodiacBadgeProps) {
  const symbolSize = size === 'lg' ? 'text-6xl' : 'text-3xl';
  const labelSize = size === 'lg' ? 'text-[length:var(--text-title)]' : 'text-[length:var(--text-base)]';

  return (
    <span className="inline-flex items-center gap-3">
      <span aria-hidden="true" className={`${symbolSize} leading-none text-[var(--color-accent)]`}>
        {ZODIAC_SYMBOLS[sign]}
      </span>
      {showLabel ? (
        <span className={`${labelSize} font-medium text-[var(--color-text)]`}>
          {ZODIAC_LABELS[sign]}
        </span>
      ) : (
        <span className="sr-only">{ZODIAC_LABELS[sign]}</span>
      )}
    </span>
  );
}
