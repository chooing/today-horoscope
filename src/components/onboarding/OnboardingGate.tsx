'use client';

import { useState } from 'react';
import { useProfile } from '@/hooks/useProfile';
import { type Profile } from '@/lib/profile';
import { ProfileForm } from './ProfileForm';
import { ProfileSummary } from './ProfileSummary';

/**
 * 온보딩 게이트 — 저장된 프로필 유무에 따라 폼/요약을 전환한다.
 * localStorage는 마운트 후에만 읽히므로(isLoaded) 하이드레이션 깜빡임/미스매치를 막기 위해
 * 로드 전에는 중립 스켈레톤을 보여준다.
 */
export function OnboardingGate() {
  const { profile, isLoaded, saveProfile } = useProfile();
  const [isEditing, setIsEditing] = useState(false);

  function handleSave(next: Profile) {
    saveProfile(next);
    setIsEditing(false);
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

  // 재방문 → 요약(수정 가능).
  return (
    <div className="w-full max-w-xl">
      <ProfileSummary profile={profile} onEdit={() => setIsEditing(true)} />
    </div>
  );
}
