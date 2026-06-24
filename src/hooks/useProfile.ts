'use client';

/**
 * 프로필 상태 훅 — localStorage에 저장된 생일+직업군을 SSR-안전하게 읽고 쓴다.
 * 서버 렌더 시점에는 localStorage가 없으므로 마운트 후에 읽고 isLoaded로 구분한다.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  STORAGE_KEY,
  parseProfile,
  serializeProfile,
  type Profile,
} from '@/lib/profile';

interface UseProfileResult {
  profile: Profile | null;
  isLoaded: boolean;
  saveProfile: (profile: Profile) => void;
  clearProfile: () => void;
}

export function useProfile(): UseProfileResult {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // SSR-안전 localStorage 읽기: 초기 렌더는 null/false, 마운트 후 동기화(연쇄 렌더 1회는 의도).
    // !isLoaded 스켈레톤이 이를 가린다. 정석 해법(useSyncExternalStore)은 #2에서 추적.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfile(parseProfile(localStorage.getItem(STORAGE_KEY)));
    setIsLoaded(true);
  }, []);

  const saveProfile = useCallback((next: Profile) => {
    localStorage.setItem(STORAGE_KEY, serializeProfile(next));
    setProfile(next);
  }, []);

  const clearProfile = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(null);
  }, []);

  return { profile, isLoaded, saveProfile, clearProfile };
}
