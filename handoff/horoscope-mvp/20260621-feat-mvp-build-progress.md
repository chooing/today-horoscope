# Handoff: feat — 오늘의 운세 MVP build progress

**Date:** 2026-06-21
**Project:** today-horoscope (/Users/chujihye/chooing/today-horoscope)
**Feature:** horoscope-mvp
**Branch / HEAD:** feat/mvp-scaffold @ b6bb468
**Status:** Handoff for review

---

## Task

직장인용 "오늘의 운세" 웹앱(MVP) 구축. 별자리 기준 + **직업군(기획자·개발자·디자이너)별 맞춤 조언**이 차별점. 첫 진입 시 생일+직업군 선택→localStorage 저장, 재방문 시 저장값 기준 노출(수정 가능). 운세 화면은 내 별자리만이 아니라 **선택 직업군의 12별자리 전체를 목록**으로 보여주고 내 별자리는 상단 Hero로 강조. Vercel 배포.

핵심 설계: **DB 불필요**(localStorage), 운세는 **Claude `claude-haiku-4-5`로 하루 1회 36개(12×3) 배치 생성 후 Next.js Data Cache(`unstable_cache` 24h)로 캐시**(무DB). 알림은 MVP 완료 후 채널 결정(Web Push/이메일/카카오 — Supabase 도입 트리거).

전체 계획서: `docs/plan/오늘의-운세-MVP.md` (프로젝트 내), 작업용 플랜: `/Users/chujihye/.claude/plans/crispy-toasting-meteor.md`.

**구현은 단계별로, 작은 단위마다 커밋, 큰 단위 완료 시 사용자 승인 게이트** (사용자 필수 워크플로우 — global memory에도 저장됨).

## What WORKED (with evidence)

- **단계 0+1 프로젝트 셋업** — 커밋 `ce39974`. `npm run build` 통과 확인. Next.js 16(App Router, TS, Tailwind 4, `src/`, `@/*` 별칭), `zod`+`@anthropic-ai/sdk` 설치, `.env.example`(커밋)/`.env.local`(gitignore 확인).
- **단계 2 도메인 로직(TDD)** — 커밋 `b6bb468`. **Jest 테스트 11개 전부 통과**(`npm test`), `npm run build` 통과.
  - `src/lib/jobs.ts`: `JOB_GROUPS`, `JOB_LABELS`(기획자/개발자/디자이너), `isJobGroup` 가드.
  - `src/lib/zodiac.ts`: 12별자리 + `ZODIAC_LABELS` + `ZODIAC_SYMBOLS`(♈…) + `getZodiacSign(date)` (염소자리 연말/연초 래핑 처리).
- **테스트 러너 = Jest** (사용자가 vitest→Jest 변경 요청). `next/jest`(SWC) 기반 `jest.config.ts`, `ts-jest` 불필요. `package.json` 스크립트 `test`/`test:watch`.

## What Did NOT Work (and why)

- **`getZodiacSign` 첫 구현의 염소자리 12/22 경계** — 실패: 루프가 sagittarius(11/23)를 먼저 매칭해 12/22를 sagittarius로 반환. 수정: `if (md >= 1222 || (md >= 101 && md <= 119)) return 'capricorn'` 가드 추가로 통과.
- **`create-next-app` 비어있지 않은 폴더에서 중단** — 실패: `README.md`, `docs/`가 conflict. 우회: `docs/`와 `README.md`를 `/tmp`로 잠시 이동→스캐폴드→복원. (지금은 정상, 재발 시 동일 우회.)

## What Has NOT Been Tried Yet

- 단계 3 이후 전부 미착수: `lib/profile.ts`/`hooks/useProfile.ts`, 온보딩 UI, Claude 콘텐츠 생성, 홈 화면, 디자인 토큰/반응형, 최종 검증.
- Claude 실호출(API 키 필요)은 아직 안 해봄 — 키 없을 때 fallback 경로가 동작해야 함(미구현).
- Playwright 화면 검증 미설정.

## Current State of Files

| File | Status | Notes |
| ---- | ------ | ----- |
| `docs/plan/오늘의-운세-MVP.md` | Complete | 전체 MVP 계획서 |
| `src/lib/jobs.ts` + `.test.ts` | Complete | 직업군 도메인, 테스트 통과 |
| `src/lib/zodiac.ts` + `.test.ts` | Complete | 별자리 도메인, 경계값 테스트 통과 |
| `jest.config.ts`, `package.json` | Complete | Jest 셋업, test 스크립트 |
| `.env.example` / `.env.local` | Complete | `ANTHROPIC_API_KEY` 자리 (local은 비어있음/gitignored) |
| `src/hooks/useProfile.ts` | Not Started | 단계 3 |
| `src/lib/profile.ts` (+test) | Not Started | 단계 3 — parseProfile/serializeProfile/STORAGE_KEY |
| `src/lib/horoscope.ts`, `src/lib/fallback.ts` | Not Started | 단계 5 |
| `src/components/**` | Not Started | 단계 4·6 |
| `src/styles/tokens.css` 등 | Not Started | 단계 7 |

## Decisions Made

- **DB 없이 MVP** — localStorage로 충분, Supabase는 알림 단계 트리거. (architect 검토)
- **AI 콘텐츠 + Data Cache 캐싱** — Supabase/KV 없이 `unstable_cache` 24h로 무DB 일일 캐시.
- **테스트 러너 Jest** — 사용자 결정(vitest에서 변경). `next/jest`로 SWC 사용.
- **운세 화면 = 직업군 12별자리 목록 + 내 별자리 Hero 강조** — 사용자 요청.
- **별자리 날짜 경계** — 통상 서양 점성술 기준(예: 양 3/21–4/19, 염소 12/22–1/19) 채택.

## Blockers & Open Questions

- 알림 채널(Web Push/이메일/카카오)은 **MVP 완료 후 사용자에게 다시 질문**하기로 보류.
- `npm audit` moderate 2건(transitive postcss) — 제안 fix가 Next 9.x 다운그레이드라 **무시**(적용 금지).

## Exact Next Step

**단계 3 (프로필 상태, TDD)** 진행 — 사용자가 "다음 단계를 진행" 승인함.
1. `src/lib/profile.test.ts` 먼저 작성(RED): `parseProfile(raw)` — 빈 값/잘못된 직업군/잘못된 날짜는 `null`, 유효하면 `{ birthday:"YYYY-MM-DD", jobGroup }`; `serializeProfile`; `STORAGE_KEY = "horoscope.profile"`.
2. `src/lib/profile.ts` 구현(GREEN) — `isJobGroup`(`src/lib/jobs.ts`) 재사용 + 생일 `YYYY-MM-DD` 정규식·유효일 검증.
3. `src/hooks/useProfile.ts` — `{ profile, isLoaded, saveProfile, clearProfile }`, SSR 안전(마운트 후 localStorage 읽기). 별자리는 저장 안 하고 `getZodiacSign(new Date(birthday))` 파생.
4. `npm test` + `npm run build` 통과 후 커밋(`feat:`), 그 다음 사용자 승인 게이트.

## Environment & Setup Notes

- `npm install` 후 `npm run dev`(개발), `npm test`(Jest), `npm run build`(검증).
- Claude 실생성에는 `.env.local`의 `ANTHROPIC_API_KEY` 필요(없으면 fallback 경로 — 아직 미구현).
- 현재 브랜치 `feat/mvp-scaffold` (main 아님). 작업 트리 클린.
