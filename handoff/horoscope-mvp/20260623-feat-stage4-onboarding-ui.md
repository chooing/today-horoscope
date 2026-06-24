# Handoff: feat — 단계 4 온보딩 UI

**Date:** 2026-06-23
**Project:** today-horoscope (/Users/chujihye/chooing/today-horoscope)
**Feature:** horoscope-mvp
**Branch / HEAD:** feat/mvp-scaffold @ f5f3668
**Status:** Handoff for review

---

## Task

직장인용 "오늘의 운세" 웹앱(MVP). 별자리 기준 + 직업군(기획자·개발자·디자이너)별 맞춤 조언이
차별점. 단계 4는 **사용자가 처음 보는 화면 = 온보딩 UI**를 만든다: 첫 진입 시 생일+직업군을
입력받아 `saveProfile`로 localStorage 저장, 저장값이 있으면 재방문 시 폼을 건너뛰고 요약을
보여준다(수정 가능). `isLoaded`로 하이드레이션 깜빡임 방지. 디자인은 다크 코스믹/에디토리얼
럭셔리(anti-template).

실제 홈(Hero + 12별자리 목록)은 **단계 6**, 콘텐츠 생성(Claude)은 **단계 5**, 디자인 토큰
반응형 확장은 **단계 7**. 전체 계획: `docs/plan/오늘의-운세-MVP.md`. 이번 단계 플랜:
`/Users/chujihye/.claude/plans/you-are-continuing-work-fizzy-giraffe.md`.

작업 방식(필수): 단계별 구현, 작은 단위마다 커밋, 큰 단위 완료 시 사용자 승인 게이트.
이 핸드오프는 **단계 4 완료** 시점(사용자 승인 게이트). 단계 0~3은 이전 핸드오프
(`20260621-feat-stage3-profile-state.md`)에 기록됨.

## What WORKED (with evidence)

- **단계 4 온보딩 UI 전체** — 커밋 `fa61e66`~`f5f3668`(6개). 확인:
  - `npm test` **32/32 통과**(기존 21 + 신규 11: validateProfile 2, ProfileForm 6, OnboardingGate 3).
  - `npx playwright test --project=chromium` **5/5 통과**(온보딩 풀플로우 + 빈제출 에러 + 320/768/1440 overflow).
  - `npm run build`(Next 16 Turbopack) 컴파일·타입체크·정적 생성 통과.
  - 실 브라우저 스크린샷 검증: 1440/375/1024 렌더 정상, 가로 overflow 없음, 포커스 링 가시(직업군 카드).
- **테스트 인프라** — `fa61e66`. RTL(@testing-library/*) + Playwright. Jest 전역은 `node` 유지,
  컴포넌트 테스트만 파일 상단 `@jest-environment jsdom` 도크블록으로 전환(도메인 테스트 회귀 0).
  `jest.setup.ts`가 jest-dom 매처 등록(`setupFilesAfterEnv`).
- **디자인 토큰/셸** — `a8c8d0b`. `src/styles/tokens.css`(oklch 다크 코스믹), `globals.css`
  (별 점묘 배경, 세리프 헤드라인 페어링, focus-visible, prefers-reduced-motion), `layout.tsx`
  (lang=ko, 한국어 메타, Noto Serif/Sans KR via next/font).
- **폼 컴포넌트(TDD)** — `1459ea9`. `JobSelect`(네이티브 라디오→세그먼트 카드), `BirthdayInput`
  (네이티브 date), `ProfileForm`(검증은 `@/lib/profile.validateProfile` 재사용).
- **게이트 연결** — `29d0412`. `OnboardingGate`(useProfile, isLoaded 스켈레톤), `ProfileSummary`
  (파생 별자리 요약+수정), `page.tsx` 연결.
- **리뷰 반영** — `f5f3668`. code-reviewer(APPROVE, 0 critical/high) + a11y-architect 지적 중
  고가치 항목 수정(아래 Decisions 참고).

## What Did NOT Work (and why)

- **`npm install`이 ERESOLVE로 실패** — 원인: Bash cwd가 이전 `cd node_modules/next/dist/docs`로
  드리프트 → npm이 상위 트리의 엉뚱한 package.json(@storybook/@rspack/@swc)을 root project로 인식.
  해결: `npm --prefix /Users/chujihye/chooing/today-horoscope install ...`로 프로젝트 루트 명시.
  교훈: **compound 명령의 `cd`가 cwd를 영구 변경**한다. npm/jest/playwright는 절대경로/`--prefix`
  또는 `cd <root> && ...`로 실행할 것.
- **Playwright `getByRole('radio',{name})` 매칭 실패** — `<label>`이 input+태그라인 span을 함께
  감싸 접근명이 "기획자 우선순위와 이해관계자"가 됨. 해결: input에 `aria-label={JOB_LABELS[job]}` 명시.
- **E2E `getByText(/개발자/)` strict-mode 위반** — 헤더 카피("기획자·개발자·디자이너")와 요약이
  중복 매칭. 해결: 요약 정확문구 `'개발자 · 1990년 3월 21일'`로 한정.
- **playwright `webServer` 120s 타임아웃 1회** — 이전 dev 서버를 kill한 뒤 포트 3000에 잔존 프로세스가
  남아 reuseExistingServer가 죽은 서버를 기다림. 해결: `lsof -ti:3000 | xargs kill -9` 후 재기동.
- **`@theme inline` 자기참조 매핑 제거** — 컴포넌트가 전부 Tailwind arbitrary value
  (`bg-[var(--color-surface)]`)를 쓰므로 `@theme inline { --color-bg: var(--color-bg) }`는 불필요·순환
  위험. 삭제(빌드 영향 없음).
- (이전 단계 교훈, 건드리지 말 것): `new Date('YYYY-MM-DD')` 직접 사용 금지(타임존 밀림 →
  `birthdayToDate` 경유), `getZodiacSign` 염소자리 가드 수정 금지, `npm audit fix --force` 금지.

## What Has NOT Been Tried Yet

- **firefox/webkit E2E** — chromium만 설치/실행(`npx playwright install chromium`). config엔 3종 등록됨.
  교차 브라우저는 `npx playwright install` 후 `--project` 생략 실행 시 동작 예상(미검증).
- **Claude 실호출 / 콘텐츠 생성** — 단계 5(`lib/horoscope.ts`/`lib/fallback.ts`) 미착수.
- **a11y 일부 미반영(의도)**: 날짜 형식 sr-only 힌트(네이티브 date엔 부정확), 로딩 스켈레톤
  aria-live(정적 헤더가 항상 노출되어 가치 낮고 오탐 위험), 동일 에러 재제출 시 role=alert 재낭독
  (setTimeout 핵 회피) — MVP 범위에서 보류.

## Current State of Files

| File | Status | Notes |
| ---- | ------ | ----- |
| `jest.config.ts`, `jest.setup.ts` | Complete | node 기본 + jsdom 도크블록, e2e 경로 제외 |
| `playwright.config.ts` | Complete | e2e/ 디렉터리, dev webServer, chromium/firefox/webkit |
| `src/styles/tokens.css` | Complete | 다크 코스믹 oklch 토큰(단계 7서 반응형 확장) |
| `src/app/globals.css`, `layout.tsx`, `page.tsx` | Complete | 셸 + 게이트 연결 |
| `src/components/onboarding/*` | Complete | JobSelect/BirthdayInput/ProfileForm/ProfileSummary/OnboardingGate (+2 test) |
| `src/lib/profile.ts` (+test) | Complete | `validateProfile(data)` 추가, parseProfile가 재사용 |
| `src/lib/jobs.ts`, `src/lib/zodiac.ts`, `src/hooks/useProfile.ts` | Complete | 이전 단계, 변경 없음 |
| `src/lib/horoscope.ts`, `src/lib/fallback.ts` | Not Started | 단계 5 |
| `src/components/horoscope/**` | Not Started | 단계 6 (Hero + 12별자리 목록) |

## Decisions Made

- **검증은 `@/lib/profile.validateProfile` 재사용** — profileSchema.safeParse 단일 게이트. 폼은
  presence + 미래일(`birthdayToDate > startOfToday`) 비즈니스 룰만 추가하고 형식/달력유효성은 도메인에 위임.
- **직업군 = 네이티브 라디오 + sr-only + 세그먼트 카드** — 키보드 화살표/체크 상태 무료. input
  sr-only라 포커스가 안 보이는 문제는 `has-[:focus-visible]`로 카드(label)에 outline 그려 해결(C1).
- **재방문 화면 = 요약 placeholder** (사용자 확정) — 단계 6에서 Hero로 대체. 별자리는 저장 안 하고
  `getZodiacSign(birthdayToDate(...))`로 파생(단일 진실원천).
- **디자인 토큰 지금 도입** (사용자 확정) — 온보딩이 첫 가시 화면이므로 핵심 토큰 선반영.
- **테스트 RTL+Playwright 둘 다** (사용자 확정).
- **a11y 리뷰 반영 범위** — C1(포커스 링), H1(직업군 label↔radiogroup aria-labelledby), H2
  (aria-invalid 명시), M1(faint 텍스트 4.5:1 상향), M2(경계 3:1 근접 상향) 수정. 나머지 보류(위).

## Blockers & Open Questions

- 알림 채널(Web Push/이메일/카카오)은 MVP 완료 후 재논의(보류 유지).
- Claude 실호출은 API 키 필요(`.env.local` ANTHROPIC_API_KEY 비어있음) — 단계 5에서 키 없을 때
  fallback 경로 동작 필수.
- 현재 브랜치 `feat/mvp-scaffold`(main 아님). 작업 트리 클린(handoff/만 untracked).

## Exact Next Step

**단계 5 (콘텐츠 생성)** 진행 — 사용자 승인 후 시작. `lib/horoscope.ts`:
`getDailyHoroscope(date, job)`가 해당 직업군 **12별자리 전체**를 반환, `unstable_cache`
(revalidate 86400)로 날짜별 캐싱. Claude `claude-haiku-4-5`로 36개(12×3) 배치 생성 → Zod 스키마
(`{sign, job, advice 2~3문장, keyword, luckyItem}`) 검증, 실패/키없음 시 `lib/fallback.ts`
하드코딩 문구. TDD: 스키마 검증 + fallback 경로 단위 테스트 우선. AGENTS.md 경고대로 작성 전
`node_modules/next/dist/docs/`에서 caching/unstable_cache 관련 가이드 확인.

## Environment & Setup Notes

- 설치: `npm --prefix <root> install` (cwd 드리프트 주의). 브라우저: `npx playwright install chromium`.
- 검증: `npm test`(Jest 32) · `npx playwright test --project=chromium`(5) · `npm run build`.
- Playwright는 `webServer`로 dev를 자동 기동하지만, 수동 dev가 떠 있으면 reuseExistingServer로 재사용.
  잔존 프로세스 타임아웃 시 `lsof -ti:3000 | xargs kill -9` 후 재시도.
- Claude 실생성은 `.env.local` ANTHROPIC_API_KEY 필요(없으면 단계 5 fallback).
