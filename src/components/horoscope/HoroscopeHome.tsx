'use client';

import { useEffect, useState } from 'react';
import type { HoroscopeSet } from '@/lib/horoscope.schema';
import { splitHoroscopeSet } from '@/lib/horoscope-view';
import { type JobGroup } from '@/lib/jobs';
import { birthdayToDate, type Profile } from '@/lib/profile';
import { getZodiacSign } from '@/lib/zodiac';
import { HoroscopeHero } from './HoroscopeHero';
import { HoroscopeList } from './HoroscopeList';
import { HoroscopeJobSwitcher } from './HoroscopeJobSwitcher';
import { HoroscopeSkeleton } from './HoroscopeSkeleton';

interface HoroscopeHomeProps {
  profile: Profile;
  /** 직업군 전환 — 상위(useProfile)에 위임해 localStorage에 영속화한다. */
  onJobChange: (job: JobGroup) => void;
  /** 프로필 전체 수정(생일 포함). */
  onEdit: () => void;
}

type Status = 'loading' | 'ready' | 'error';

/**
 * 홈 화면 오케스트레이터 — 저장된 프로필로 오늘의 운세를 불러와 Hero + 12별자리 목록을 구성한다.
 * 서버 전용 getDailyHoroscope는 /api/horoscope 라우트가 감싸므로 여기서는 직업군을 쿼리로 fetch한다.
 * 별자리는 저장값이 아니라 생일에서 파생한다(단일 진실원천). 직업군이 바뀌면 운세 전체를 다시 받는다.
 */
export function HoroscopeHome({ profile, onJobChange, onEdit }: HoroscopeHomeProps) {
  const mySign = getZodiacSign(birthdayToDate(profile.birthday));
  const job = profile.jobGroup;

  const [data, setData] = useState<HoroscopeSet | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    const controller = new AbortController();
    // 직업군(job) 변경 시 이전 운세 대신 스켈레톤을 즉시 보이기 위한 의도된 동기 리셋.
    // 검증된 job-switch 새로고침 UX. set-state-in-effect 동일 사례는 #2에서 추적.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus('loading');

    fetch(`/api/horoscope?job=${job}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`운세 요청 실패: ${res.status}`);
        return res.json() as Promise<HoroscopeSet>;
      })
      .then((set) => {
        setData(set);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setStatus('error');
      });

    return () => controller.abort();
  }, [job]);

  if (status === 'error') {
    return (
      <div className="flex w-full flex-col items-center gap-5 text-center">
        <HoroscopeJobSwitcher value={job} onChange={onJobChange} onEdit={onEdit} />
        <p role="alert" className="text-[var(--color-text-muted)]">
          오늘의 운세를 불러오지 못했어요. 잠시 후 다시 시도해주세요.
        </p>
      </div>
    );
  }

  if (status === 'loading' || !data) {
    return (
      <div className="flex w-full flex-col gap-8">
        <HoroscopeJobSwitcher value={job} onChange={onJobChange} onEdit={onEdit} disabled />
        <HoroscopeSkeleton />
      </div>
    );
  }

  const { hero } = splitHoroscopeSet(data, mySign);

  return (
    <div className="flex w-full flex-col gap-8 text-left">
      <HoroscopeJobSwitcher value={job} onChange={onJobChange} onEdit={onEdit} />
      <HoroscopeHero entry={hero} jobGroup={job} />
      <HoroscopeList entries={data} mySign={mySign} />
    </div>
  );
}
