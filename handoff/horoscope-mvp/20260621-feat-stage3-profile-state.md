# Handoff: feat — 단계 3 프로필 상태(localStorage)

**Date:** 2026-06-21
**Project:** today-horoscope (/Users/chujihye/chooing/today-horoscope)
**Feature:** horoscope-mvp
**Branch / HEAD:** feat/mvp-scaffold @ e9c57ea
**Status:** Handoff for review

---

## Task

직장인용 "오늘의 운세" 웹앱(MVP). 별자리 기준 + 직업군(기획자·개발자·디자이너)별 맞춤 조언이
차별점. 첫 진입 시 생일+직업군 선택→localStorage 저장, 재방문 시 저장값 기준 노출(수정 가능).
운세 화면은 선택 직업군의 12별자리 전체를 목록으로 보여주고 내 별자리는 상단 Hero로 강조.
무DB(localStorage) + Claude `claude-haiku-4-5`로 하루 1회 36개(12×3) 배치 생성 후 Next.js
Data Cache(`unstable_cache` 24h)로 캐싱. Vercel 배포.

전체 계획: `docs/plan/오늘의-운세-MVP.md`. 작업 플랜: `/Users/chujihye/.claude/plans/crispy-toasting-meteor.md`.
이번 단계 플랜: `/Users/chujihye/.claude/plans/first-read-the-full-atomic-kitten.md`.

작업 방식(필수): 단계별 구현, 작은 단위마다 커밋, 큰 단위 완료 시 사용자 승인 게이트.
모호하면 멈추고 질문.

이 핸드오프는 **단계 3(프로필 상태, TDD) 완료** 시점. 단계 0~2는 이전 핸드오프
(`20260621-feat-mvp-build-progress.md`)에 기록됨.

## What WORKED (with evidence)

- **단계 3 프로필 도메인 + 훅** — 커밋 `e9c57ea`. `npm test` **21/21 통과**(기존 11 + 신규 10),
  `npm run build`(Next.js 16 Turbopack) 컴파일·TypeScript·정적 생성 전부 통과.
  - `src/lib/profile.ts`: `STORAGE_KEY='horoscope.profile'`, `Profile` 타입
    (`{birthday:'YYYY-MM-DD', jobGroup}`), `parseProfile`/`serializeProfile`/`birthdayToDate`.
    zod 스키마 검증 — `isJobGroup`(src/lib/jobs.ts) 재사용 + 생일 정규식 + 라운드트립 유효일 검사.
  - `src/lib/profile.test.ts`: null/빈문자열/깨진JSON/잘못된 직업군/잘못된 날짜형식/존재하지않는
    날짜(2026-02-30, 2026-13-01)/유효입력/직렬화 라운드트립/타임존-안전 별자리 파생 커버.
  - `src/hooks/useProfile.ts`: `'use client'`, `{ profile, isLoaded, saveProfile, clearProfile }`.
    `useState(null)`+`isLoaded=false`로 시작 → `useEffect`에서 마운트 후 localStorage 읽기(SSR 안전).
- **이전 단계(0~2)** — 커밋 `ce39974`, `b6bb468`. Next.js 16 셋업, zodiac/jobs 도메인. (변경 없음)

## What Did NOT Work (and why)

- **이번 단계에서 새로 실패한 접근 없음.** TDD RED→GREEN 한 번에 통과.
- (이전 단계 교훈, 재발 방지용 — 건드리지 말 것)
  - `getZodiacSign` 단순 루프 → 염소자리 12/22가 sagittarius로 잘못 매칭.
    해결책 `if (md >= 1222 || (md >= 101 && md <= 119)) return 'capricorn'` 이미 적용·통과됨.
  - `create-next-app`을 비어있지 않은 폴더에서 실행 → README/docs conflict. (스캐폴드 완료, 재실행 불필요)
  - `npm audit fix --force` → Next.js 9.x 다운그레이드하는 잘못된 해법. **적용 금지.**

## What Has NOT Been Tried Yet

- 단계 4(온보딩 UI) 이후 전부 미착수: 온보딩 입력 폼, Claude 콘텐츠 생성(`lib/horoscope.ts`/
  `lib/fallback.ts`), 홈/운세 화면, 디자인 토큰·반응형(`styles/`), 최종 Playwright 검증.
- Claude 실호출(API 키 필요) 미시도 — 키 없을 때 fallback 경로가 동작해야 함(단계 5에서 구현).
- `useProfile` 훅 자체의 단위 테스트 미작성 — 의도적. 단계 4 온보딩 UI/Playwright에서 다룰 예정.
  현재는 `npm run build` 타입체크로만 검증됨.

## Current State of Files

| File | Status | Notes |
| ---- | ------ | ----- |
| `src/lib/profile.ts` (+test) | Complete | 프로필 검증/직렬화, zod, 테스트 10개 통과 |
| `src/hooks/useProfile.ts` | Complete | SSR-안전 훅, build 통과(단위 테스트는 단계 4) |
| `src/lib/jobs.ts` (+test) | Complete | 직업군 도메인 (이전 단계) |
| `src/lib/zodiac.ts` (+test) | Complete | 별자리 도메인 (이전 단계) |
| `.env.local` | Complete | ANTHROPIC_API_KEY 비어있음(gitignored) |
| `src/lib/horoscope.ts`, `src/lib/fallback.ts` | Not Started | 단계 5 |
| `src/components/**` | Not Started | 단계 4·6 (온보딩/홈/운세) |
| `src/styles/tokens.css` 등 | Not Started | 단계 7 |

## Decisions Made

- **검증은 zod로** — 프로젝트 의존성이며 TS 룰 권장. 손수 짠 분기 대신 스키마 `safeParse`로
  실패 시 `null` 반환(localStorage는 신뢰 불가 경계 — 절대 throw 안 함).
- **별자리 저장 안 함** — `Profile`에 zodiac 미포함. 소비 측에서
  `getZodiacSign(birthdayToDate(profile.birthday))`로 파생(단일 진실원천).
- **`birthdayToDate` 헬퍼 도입** — `new Date('YYYY-MM-DD')`는 UTC 자정 파싱이라 음수 타임존에서
  별자리 하루 밀림. 연/월/일 분해 후 `new Date(y, m-1, d)`(로컬)로 구성. 유효일 검사에도 재사용.
- **훅 반환 형태 `{ profile, isLoaded, saveProfile, clearProfile }`** — 핸드오프 지침대로.

## Blockers & Open Questions

- 알림 채널(Web Push/이메일/카카오)은 MVP 완료 후 사용자에게 다시 질문하기로 보류.
- Claude 실호출은 API 키 필요 — 키 없을 때 fallback 경로 동작 필요(단계 5에서 구현).
- 현재 브랜치 `feat/mvp-scaffold`(main 아님), 작업 트리 클린(handoff/ 폴더만 untracked).

## Exact Next Step

**단계 4 (온보딩 UI)** 진행 — 사용자 승인 후 시작.
첫 진입 시 생일 입력 + 직업군 선택 폼을 만들어 `useProfile.saveProfile`로 저장하고, 저장값이
있으면 재방문 시 건너뛴다(수정 가능). `isLoaded`로 SSR 하이드레이션 깜빡임 방지. 디자인 품질
기준(ECC web/design-quality.md) 적용 — 템플릿 느낌 회피, 의도적 위계/타이포/상태.
TDD/Playwright 검증 범위는 단계 시작 시 사용자와 합의.

## Environment & Setup Notes

- `npm install` 후 `npm run dev`(개발), `npm test`(Jest 21개), `npm run build`(검증).
- Claude 실생성에는 `.env.local`의 `ANTHROPIC_API_KEY` 필요(없으면 fallback — 단계 5 미구현).
- 테스트 러너 = Jest(next/jest, SWC), `testEnvironment: 'node'`, `@/*`→`src/*` 매핑.
