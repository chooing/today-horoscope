'use client';

import { useState } from 'react';
import { useProfile } from '@/hooks/useProfile';
import { type JobGroup } from '@/lib/jobs';
import { type Profile } from '@/lib/profile';
import { HoroscopeHome } from '@/components/horoscope/HoroscopeHome';
import { ProfileForm } from './ProfileForm';

/**
 * 온보딩 게이트 — 저장된 프로필 유무에 따라 폼/홈 화면을 전환한다.
 * localStorage는 마운트 후에만 읽히므로(isLoaded) 하이드레이션 깜빡임/미스매치를 막기 위해
 * 로드 전에는 중립 스켈레톤을 보여준다. useProfile을 단일 진실원천으로 소유하고
 * 프로필 저장/직업군 전환을 HoroscopeHome에 위임한다.
 */
export function OnboardingGate() {
  const { profile, isLoaded, saveProfile } = useProfile();
  const [isEditing, setIsEditing] = useState(false);

  function handleSave(next: Profile) {
    saveProfile(next);
    setIsEditing(false);
  }

  function handleJobChange(job: JobGroup) {
    if (profile) saveProfile({ ...profile, jobGroup: job });
  }

  if (!isLoaded) {
    return (
      <div
        aria-hidden="true"
        className="h-64 w-full max-w-xl animate-pulse rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]"
      />
    );
  }

  // 첫 진입(또는 수정 중) → 폼.
  if (!profile || isEditing) {
    return (
      <div className="w-full max-w-xl">
        <ProfileForm
          initial={profile ?? undefined}
          onSubmit={handleSave}
          onCancel={profile ? () => setIsEditing(false) : undefined}
          submitLabel={profile ? '저장하기' : '오늘의 운세 시작하기'}
        />
      </div>
    );
  }

  // 재방문 → 오늘의 운세 홈(Hero + 12별자리 목록).
  return (
    <div className="w-full">
      <HoroscopeHome
        profile={profile}
        onJobChange={handleJobChange}
        onEdit={() => setIsEditing(true)}
      />
    </div>
  );
}
