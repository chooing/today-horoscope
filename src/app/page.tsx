// 홈 — 온보딩 게이트는 단계 4 커밋 4에서 연결한다. 지금은 디자인 셸 확인용 최소 화면.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-[var(--space-section)] text-center">
      <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-accent)]">
        Today&apos;s Horoscope
      </p>
      <h1 className="mt-4 max-w-2xl text-[length:var(--text-hero)] text-[var(--color-text)]">
        직장인을 위한 별자리 운세
      </h1>
      <p className="mt-6 max-w-md text-[var(--color-text-muted)]">
        생일과 직업군을 고르면 매일 맞춤 조언을 받아볼 수 있어요.
      </p>
    </main>
  );
}
