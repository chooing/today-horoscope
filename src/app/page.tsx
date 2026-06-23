import { OnboardingGate } from "@/components/onboarding/OnboardingGate";

// 홈 — 서버 컴포넌트. 헤드라인/카피는 서버에서, 인터랙션은 OnboardingGate(client)가 담당.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-12 px-6 py-[var(--space-section)] text-center">
      <header className="flex flex-col items-center gap-4">
        <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-accent)]">
          Today&apos;s Horoscope
        </p>
        <h1 className="max-w-2xl text-[length:var(--text-hero)] text-[var(--color-text)]">
          직장인을 위한 별자리 운세
        </h1>
        <p className="max-w-md text-[length:var(--text-lead)] text-[var(--color-text-muted)]">
          생일과 직업군을 고르면, 기획자·개발자·디자이너에 맞춘 오늘의 조언을 매일 받아볼 수 있어요.
        </p>
      </header>

      <OnboardingGate />
    </main>
  );
}
