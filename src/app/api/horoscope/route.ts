/**
 * GET /api/horoscope?job=<planner|developer|designer>
 *
 * 서버/클라 경계 다리 — 프로필은 클라이언트 localStorage에만 있고 `getDailyHoroscope`는
 * 서버 전용('use cache')이라, 클라가 직업군을 쿼리로 넘기면 서버가 해당 직업군의 12별자리
 * 운세를 돌려준다. 콘텐츠는 (날짜, 직업군) 단위로 서버 공유 캐시되어 모든 방문자가 동일하다.
 */
import type { NextRequest } from 'next/server';
import { getDailyHoroscope } from '@/lib/horoscope';
import { isJobGroup } from '@/lib/jobs';

export async function GET(request: NextRequest) {
  const job = request.nextUrl.searchParams.get('job');

  if (!isJobGroup(job)) {
    return Response.json(
      { error: 'job 쿼리는 planner · developer · designer 중 하나여야 합니다.' },
      { status: 400 },
    );
  }

  const horoscopes = await getDailyHoroscope(new Date(), job);
  return Response.json(horoscopes);
}
