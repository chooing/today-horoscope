# Handoff: feat — 단계 6 홈 화면 (Hero + 12별자리 목록)

**Date:** 2026-06-24
**Project:** today-horoscope (/Users/chujihye/chooing/today-horoscope)
**Feature:** horoscope-mvp
**Branch / HEAD:** feat/mvp-scaffold @ b36c572
**Status:** 단계 6 구현 완료 · 사용자 승인 게이트 통과. 다음 세션 = (1) lint 부채 기록 (2) 재발 방지 (3) QA.

---

## Task

직장인용 "오늘의 운세" 웹앱(MVP). 별자리 기준 + 직업군(기획자·개발자·디자이너)별 맞춤 조언이 차별점.
무DB(localStorage) + Claude `claude-haiku-4-5`로 운세를 하루 1회 생성하고 Next 16 Data Cache로 날짜·직업군
단위 캐싱. Vercel 배포. 전체 계획: `docs/plan/오늘의-운세-MVP.md`.

**단계 6 = 홈 화면.** 저장된 프로필의 별자리를 `getZodiacSign(birthdayToDate(profile.birthday))`로 파생 →
`getDailyHoroscope(new Date(), profile.jobGroup)`로 12별자리 운세를 받아 **내 별자리는 상단 Hero, 나머지는
하단 12개 목록**(내 별자리 카드는 목록 안에서도 활성 표시). 직업군 변경 시 전체 갱신. 다크 코스믹/에디토리얼
럭셔리 유지.

작업 방식(필수): 단계별 구현, 작은 단위마다 커밋, 큰 단위 완료 시 사용자 승인 게이트. 모호하면 멈추고 질문.
현재 브랜치 feat/mvp-scaffold(main 아님).

## What WORKED (with evidence)

- **단계 6 전체 구현** — 커밋 `6126b16`~`b36c572`(8개). 검증 전부 통과:
  - `npm test` **82/82**(기존 63 + 신규 19: split 4, primitives 5, hero/list 2, switcher 4, home 4).
  - `npm run build`(Next 16.2.9 Turbopack) **통과** — "Cache Components enabled", `/`·`/_not-found` 정적
    prerender 유지, `/api/horoscope` 동적(ƒ), TypeScript 통과.
  - `npx playwright test --project=chromium` **11/11** — 온보딩→홈, 직업군 전환 시 전체 갱신, 새로고침 영속,
    320/768/1024/1440에서 1/2/3열 그리드 반응 + 가로 오버플로 없음.
  - 시각 검증 — 4개 브레이크포인트 스크린샷 확인(다크 코스믹 유지, Hero 금색 글로우, 내 별자리 카드 "내
    별자리" 뱃지 활성). 스크린샷은 임시 `/tmp/home-*.png`였고 리포에는 커밋 안 함.
- **서버/클라 경계 = Option C(라우트 핸들러 + 클라 fetch)** — 사용자 승인. `page.tsx`(정적) → `OnboardingGate`
  (client) → `HoroscopeHome`(client, `fetch('/api/horoscope?job=X')`) → 라우트 핸들러가 서버에서
  `getDailyHoroscope` 호출. 프로필은 클라이언트에만 남고, 콘텐츠는 `(날짜, 직업군)` 서버 공유 캐시 유지.
- **직업군 전환 영속화** — 단일 진실원천을 `useProfile`로 유지하기 위해 `HoroscopeHome`은 로컬 job state를
  두지 않고 `profile.jobGroup`을 그대로 쓴다. 전환 시 `OnboardingGate.handleJobChange`→`saveProfile({...profile,
  jobGroup})`로 localStorage에 저장 → prop 갱신 → fetch effect 재실행. 새로고침해도 유지(E2E로 검증).
- **별자리 파생 단일화** — 별자리는 저장값이 아니라 항상 생일에서 `getZodiacSign(birthdayToDate(...))`로 파생.

## What Did NOT Work (and why)

- **Playwright에서 sr-only 라디오 직접 클릭 실패** — `HoroscopeJobSwitcher`의 `<input type=radio>`가 `sr-only`
  (화면 밖)라 `getByRole('radio').click()`이 "element outside viewport"로 실패. **해결: 보이는 세그먼트 라벨을
  `getByText('디자이너', {exact:true}).click()`로 클릭**(온보딩 폼과 동일 패턴). 체크 상태 검증은 `toBeChecked()`
  그대로 OK.
- **E2E `addInitScript` 시드가 새로고침마다 재실행돼 영속성 테스트 깨짐** — addInitScript는 reload 포함 모든
  네비게이션에서 다시 돌아 프로필을 원래값으로 덮어씀 → 앱이 저장한 변경이 사라짐. **해결: 시드를 "값이 없을
  때만" 설정(`if (!localStorage.getItem(key)) ...`).**
- (이전 단계 교훈, 건드리지 말 것): `new Date('YYYY-MM-DD')` 직접 사용 금지(→ `birthdayToDate`), `getZodiacSign`
  염소자리 가드 수정 금지, `getDailyHoroscope` 캐시 키에 Date 객체 직접 금지(→ `toDateKey`), `npm audit fix
  --force` 금지, `npm install`은 cwd 드리프트 주의(`npm --prefix <root>` 또는 `cd <root> &&`), `'use cache'`는
  라우트 핸들러 본문에 직접 못 쓰고 헬퍼로 감싸야 함(이미 `getDailyHoroscope`가 감쌈), zsh에서 `?` 포함 URL은
  따옴표 필요(`curl "...?job=developer"`), Playwright 잔존 프로세스는 `lsof -ti:3000 | xargs kill -9`.

## Current State of Files

| File | Status | Notes |
| ---- | ------ | ----- |
| `src/lib/horoscope-view.ts` (+test) | 신규 Complete | `splitHoroscopeSet(set, mySign)` → `{hero, rest}`. 순수 모듈 |
| `src/app/api/horoscope/route.ts` | 신규 Complete | `GET ?job=` → `isJobGroup` 가드(400) → `getDailyHoroscope` → json |
| `src/components/horoscope/ZodiacBadge.tsx` | 신규 Complete | 심볼(aria-hidden)+한국어 라벨, size sm/lg |
| `src/components/horoscope/HoroscopeCard.tsx` (+test) | 신규 Complete | 목록 카드, active=내 별자리(accent+glow+aria-current) |
| `src/components/horoscope/HoroscopeSkeleton.tsx` | 신규 Complete | Hero+그리드 실루엣 pulse, aria-live 상태 |
| `src/components/horoscope/HoroscopeHero.tsx` (+test) | 신규 Complete | 큰 배지+전체 advice+keyword(금)/luckyItem(블루) |
| `src/components/horoscope/HoroscopeList.tsx` | 신규 Complete | 반응형 그리드(1→2→3열), 12개, mySign 활성 |
| `src/components/horoscope/HoroscopeJobSwitcher.tsx` (+test) | 신규 Complete | 세그먼트 라디오 + "프로필 수정", disabled |
| `src/components/horoscope/HoroscopeHome.tsx` (+test) | 신규 Complete | 'use client' fetch+abort+상태, split→Hero+List |
| `src/components/onboarding/OnboardingGate.tsx` | 수정 Complete | summary 분기 → `HoroscopeHome`, handleJobChange 추가 |
| `src/components/onboarding/OnboardingGate.test.tsx` | 수정 Complete | fetch 모킹, Hero(`염소자리`)·`프로필 수정` 검증 |
| `src/components/onboarding/ProfileSummary.tsx` | 삭제 | 단계 6 placeholder 제거(`git rm`) |
| `src/app/page.tsx` | 수정 Complete | main `max-w-3xl`→`max-w-5xl`(12카드 그리드용) |
| `e2e/home.spec.ts` | 신규 Complete | Hero/12목록/활성, 직업전환 갱신+영속, 그리드 반응 |
| `e2e/onboarding.spec.ts` | 수정 Complete | 저장 후 홈 화면 기준으로 단언 갱신 |
| `src/lib/horoscope.ts`, `fallback.ts`, `horoscope.schema.ts`, `zodiac.ts`, `jobs.ts`, `profile.ts`, `hooks/useProfile.ts`, `src/styles/tokens.css` | 재사용(변경 없음) | 단계 0~5 |
| `.env.local` | — | ANTHROPIC_API_KEY 비어있음(gitignored) → 항상 fallback 12건 |

## Decisions Made

- **경계 = Option C(라우트 핸들러)** — searchParams/RSC(Option A) 대신. 이유: 프로필이 클라 전용이라 개인화
  콘텐츠는 어차피 초기 HTML에 못 담음 → 서버 렌더 이점 없음. URL에 프로필 안 노출, PPR/Suspense 안무 불필요,
  page.tsx 정적 유지. 서버 공유 캐시(`'use cache'`)는 그대로 유지.
- **직업군 전환은 영속화** — 전환을 보기 전용으로 두지 않고 `saveProfile`로 localStorage에 저장(새로고침 후
  유지). 요구사항 "직업군 변경 시 전체 갱신"에 부합.
- **목록은 12개 전부**(내 별자리 포함, 활성 표시) — Hero는 split.hero, List는 set 전체+mySign. 요구사항
  "내 별자리 카드는 목록 안에서도 활성 표시" 충족.
- **page.tsx main 폭 `max-w-5xl`** — 12카드 3열 그리드 공간 확보. 온보딩 폼은 자체 `max-w-xl`이라 영향 없음.

## Blockers & Open Questions

- **(선재 lint 부채) `src/hooks/useProfile.ts:26-29` — `react-hooks/set-state-in-effect`**
  `npm run lint`이 이 규칙으로 실패한다. effect 본문에서 동기 `setProfile`/`setIsLoaded` 호출이 "cascading
  render"라는 지적. **그러나 이건 SSR-안전 localStorage 읽기의 정석 패턴**(localStorage는 서버에 없으므로 초기엔
  null/false로 렌더 → 마운트 후 effect에서 읽고 `isLoaded`로 구분 → hydration mismatch 방지). 연쇄 렌더 1회는
  의도된 비용이고 `OnboardingGate`의 `!isLoaded` 스켈레톤이 이를 가린다.
  - **선재 확인:** 단계 5 베이스(`9d7256c`)의 useProfile.ts를 eslint에 넣어도 동일 에러. 단계 0~4부터 있던
    것이고 이전 핸드오프가 lint를 안 돌려 안 드러났을 뿐. `next build`는 이 규칙을 빌드 실패로 안 봐서 빌드는
    계속 통과.
  - **사용자 결정 = Option A**: useProfile은 **건드리지 않는다**(리팩터 X). 대신 **GitHub 이슈 + docs md로 기록**
    하고 백로그로 남긴다. (정석 해법은 `useSyncExternalStore`지만 단계 4 코드 변경 범위가 커 보류.)
- 실 Claude 생성은 ANTHROPIC_API_KEY 필요(`.env.local` 비어있음) — 화면은 fallback 12건이 결정적으로 렌더(플랜의
  "API 키 없는 환경 fallback 렌더 확인"과 일치). 실 프롬프트 품질/JSON 준수 실측 미완.
- firefox/webkit E2E 미검증(chromium만).
- fallback advice 문구는 AI 작성 기본값, 사용자 톤 검수 미완(MVP 허용).
- 알림 채널(Web Push/이메일/카카오)은 MVP 완료 후 재논의(보류).

## Exact Next Step (다음 세션 작업 — 사용자 답변 반영)

새 세션 권장(현 세션 컨텍스트·비용 큼: $80+). 순서:

### 1. lint 부채 기록 (Option A — 코드 수정 없음)
- **(a) GitHub 이슈 등록** (remote: `github.com/chooing/today-horoscope`, `gh issue create` 사용). 제목/본문 예:
  - 제목: `chore: useProfile의 react-hooks/set-state-in-effect lint 에러(선재) — SSR-안전 패턴`
  - 본문 요지: 위치 `src/hooks/useProfile.ts:26-29`, 규칙 `react-hooks/set-state-in-effect`, **버그 아님**(SSR-안전
    localStorage 읽기 정석), 단계 0~4부터 선재(`9d7256c`에서 재현), `next build`엔 영향 없음, 정석 해법은
    `useSyncExternalStore` 마이그레이션이나 범위가 커 보류. 라벨: `tech-debt`, `good first issue`(선택).
- **(b) docs md 작성** — 제안 경로 `docs/known-issues/useProfile-set-state-in-effect.md`(또는 `docs/tech-debt/`).
  이슈 본문과 동일 내용 + 등록한 이슈 번호 링크. `docs/`에는 현재 `plan/`만 있으니 폴더 신설.

### 2. 재발 방지 (lint가 빠지지 않게) — 사용자 요청
"앞으로 이런 일(lint 미실행으로 누락)이 없도록" 하고 싶다는 요청. **권장(가벼운 것부터):**
- **(권장 1) CI 워크플로 추가** — `.github/workflows/ci.yml` 신설: PR/push 시 `npm ci` → `npm run lint` →
  `npm test` → `npm run build`를 게이트로. 가장 확실하고 환경 독립적. **단, useProfile 선재 에러가 있으면 CI가
  바로 red가 됨** → 그래서 1번(Option A: 코드 수정 안 함)과 충돌. **해결책 둘 중 택:**
  - (i) 해당 한 줄만 `// eslint-disable-next-line react-hooks/set-state-in-effect`로 **국소 억제 + 사유 주석**
    (Option A의 "코드 미수정"과 거의 상충 없음 — 동작 변경 0, 주석만). 이러면 CI green 가능. **사용자에게
    확인 필요**: 순수 A(억제도 안 함)면 CI는 lint를 `--max-warnings`로 완화하거나 lint를 informational로.
  - (ii) eslint 설정에서 이 규칙을 `warn`으로 낮추거나 useProfile.ts만 override. (전역 영향 주의.)
- **(권장 2) 로컬 Stop 훅** — 세션 종료 시 `npm run lint`(+`npm test`) 자동 실행해 누락 방지(rules/web/hooks.md의
  "Final Build Verification" 패턴). 단 현재 lint red면 매 세션 종료가 시끄러움 → 1·2번 정리 후 도입.
- **(권장 3, 선택) pre-commit 훅** — husky + lint-staged로 변경 파일만 `eslint --fix`. 설치/설정 비용 있음.
- **결정 포인트(다음 세션에서 사용자에게 물을 것):** Option A를 "국소 eslint-disable 허용"으로 볼지(→ CI green
  깔끔) "주석조차 불가"로 볼지. 전자를 권장.

### 3. QA 진행
위 1·2 정리 후 단계 전체(0~6)에 대한 QA. 범위 합의 필요하나 후보:
- 실 ANTHROPIC_API_KEY 채워 `generateHoroscopesForJob` 실제 생성·파싱 경로 첫 실측(프롬프트 품질/JSON 준수).
- firefox/webkit E2E 확장.
- a11y(키보드 내비/대비/reduced-motion) 정밀 점검, Lighthouse/CWV.
- fallback 문구 사용자 톤 검수.
- 엣지: 미래 생일 차단, 잘못된 localStorage 복구, 네트워크 실패 시 에러 UI.

> 주의: AGENTS.md 경고대로 Next 16은 학습데이터와 다름 — 코드 작성 전 `node_modules/next/dist/docs/`의 관련
> 가이드 확인. 작업 방식(작은 단위 커밋·승인 게이트·모호하면 질문) 유지.

## Environment & Setup Notes

- 설치: `npm --prefix /Users/chujihye/chooing/today-horoscope install` (cwd 드리프트 주의). 브라우저:
  `npx playwright install chromium`.
- 검증: `npm test`(Jest 82) · `npm run build`(Next 16.2.9, "Cache Components enabled" 확인) ·
  `npx playwright test --project=chromium`(11). lint: `npm run lint`(현재 useProfile 선재 에러로 fail).
- 라우트 수동 확인: dev 띄우고 `curl "http://localhost:3000/api/horoscope?job=developer"`(zsh는 따옴표 필수) →
  12건 fallback. 잘못된 job → 400.
- Playwright 잔존 프로세스 타임아웃 시 `lsof -ti:3000 | xargs kill -9` 후 재시도.
- 프로젝트 메모리: `stage5-caching-decision.md`(캐싱 결정), `incremental-commit-approval-workflow.md`(작업 방식).
- 커밋 목록(단계 6): `6126b16` split 헬퍼 · `25e7622` 라우트 · `68cd5bf` primitives · `76aee12` Hero/List ·
  `16962a9` switcher · `16bd8b5` HoroscopeHome · `6c4e86a` 게이트 재배선/ProfileSummary 삭제 · `b36c572` e2e.
