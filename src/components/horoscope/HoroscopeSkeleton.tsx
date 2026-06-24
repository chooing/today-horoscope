/**
 * 운세 로딩 스켈레톤 — Hero + 카드 그리드 실루엣. 온보딩 게이트의 pulse 패턴을 따른다.
 * 시각 요소는 aria-hidden, 스크린리더에는 aria-live 상태 텍스트로 로딩을 알린다.
 */
export function HoroscopeSkeleton() {
  return (
    <div className="flex w-full flex-col gap-8">
      <p role="status" aria-live="polite" className="sr-only">
        운세를 불러오는 중입니다.
      </p>

      {/* Hero 자리 */}
      <div
        aria-hidden="true"
        className="h-48 w-full animate-pulse rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] motion-reduce:animate-none"
      />

      {/* 카드 그리드 자리 */}
      <div aria-hidden="true" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  );
}
