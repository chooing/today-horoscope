# Handoff: feat — 단계 5 콘텐츠 생성 (lib/horoscope)

**Date:** 2026-06-24
**Project:** today-horoscope (/Users/chujihye/chooing/today-horoscope)
**Feature:** horoscope-mvp
**Branch / HEAD:** feat/mvp-scaffold @ ec6fa3f
**Status:** Handoff for review

---

## Task

직장인용 "오늘의 운세" 웹앱(MVP). 별자리 기준 + 직업군(기획자·개발자·디자이너)별 맞춤 조언이
차별점. 무DB(localStorage) + Claude `claude-haiku-4-5`로 운세를 하루 1회 생성하고 Next.js Data
Cache로 날짜별 캐싱. Vercel 배포. 전체 계획: `docs/plan/오늘의-운세-MVP.md`.

**단계 5 = 콘텐츠 생성(데이터 계층).** `getDailyHoroscope(date, job)`가 선택 직업군의 12별자리
운세 전체를 반환하고, 서버 공유 캐시로 같은 날·같은 직업군 방문자 전원이 동일 콘텐츠를 본다
(인당 요청 없음, DB 불필요). 실 화면 연결은 **단계 6**(Hero + 12별자리 목록).

이번 핸드오프는 **단계 5 완료** 시점(사용자 승인 게이트). 단계 4(온보딩 UI)는 이전 핸드오프
`20260623-feat-stage4-onboarding-ui.md`에 기록됨.

작업 방식(필수): 단계별 구현, 작은 단위마다 커밋, 큰 단위 완료 시 사용자 승인 게이트. 모호하면
멈추고 질문. 현재 브랜치 `feat/mvp-scaffold`(main 아님).

## What WORKED (with evidence)

- **단계 5 데이터 계층 전체** — 커밋 `d056b4e`~`ec6fa3f`(3개). 확인:
  - `npm test` **63/63 통과**(기존 32 + 신규 31: 스키마 13, fallback 10, horoscope 8).
  - `npm run build`(Next 16.2.9 Turbopack) **통과** — "Cache Components enabled" 출력, `/`·`/_not-found`
    정적 prerender 유지, TypeScript 통과. → `cacheComponents: true` 전역 플래그가 기존 온보딩/홈
    빌드를 깨지 않음을 확인.
- **Zod 스키마(`horoscope.schema.ts`)** — `horoscopeEntrySchema`(`{sign, job, advice, keyword, luckyItem}`,
  각 min(1)) + `horoscopeSetSchema`(정확히 12건). SDK/캐시 import 없는 순수 모듈이라 fallback·테스트가
  자유롭게 import. 테스트로 accept/reject 전 케이스 검증.
- **fallback(`fallback.ts`)** — 직업군별 톤 문장 풀(advice 6·keyword 6·luckyItem 6)을 `ZODIAC_SIGNS.map`
  으로 오프셋 배분 → **12별자리×3직업=36건 구조적 보장**(별자리 누락 불가). 테스트로 12건/커버리지/
  job 일치/36건 검증.
- **생성 코어(`generateHoroscopesForJob(dateKey, job)`)** — 절대 throw 안 함. 키 없음→즉시 fallback,
  파싱 실패/검증 실패/별자리 미커버/job 불일치/API 예외→전부 fallback. SDK 모킹으로 8 경로 전부 검증.

## What Did NOT Work (and why)

- **`jest.mock('@anthropic-ai/sdk')` 팩토리에서 외부 `const` 참조 → TDZ 에러**
  ("Cannot access 'mockConstructor' before initialization"). 원인: import가 const 선언 위로 호이스팅돼
  horoscope.ts가 const 초기화 전에 SDK 모듈을 require하며 팩토리 실행. **해결: mock 함수를 팩토리
  내부에서 만들고 `create`를 생성자 mock에 매달아(`ctor.create = create`) import 후 꺼내 씀.**
  (`mock` 접두사 예외는 문법만 허용할 뿐 런타임 TDZ는 못 피함.)
- (이전 단계 교훈, 건드리지 말 것): `new Date('YYYY-MM-DD')` 직접 사용 금지(타임존 밀림 →
  `birthdayToDate` 경유), `getZodiacSign` 염소자리 가드 수정 금지, `npm audit fix --force` 금지,
  `npm install`은 cwd 드리프트 주의(`npm --prefix <root>` 또는 `cd <root> &&`).

## What Has NOT Been Tried Yet

- **실 Claude 호출** — `.env.local` ANTHROPIC_API_KEY 비어있어 미검증. 키 채우면 `generateHoroscopesForJob`
  의 실제 생성·파싱 경로가 처음으로 돈다(현재는 키 없어 항상 fallback). 프롬프트 품질/JSON 준수
  실측 필요.
- **`'use cache'` 래퍼 런타임 동작** — 빌드는 통과하나 아직 어떤 페이지도 `getDailyHoroscope`를
  호출하지 않아 캐시가 실제로 도는지는 단계 6에서 첫 확인.
- **firefox/webkit E2E** — chromium만 설치/실행 중(이전 단계부터).

## Current State of Files

| File | Status | Notes |
| ---- | ------ | ----- |
| `src/lib/horoscope.schema.ts` (+test) | Complete | Zod entry/set 스키마 + 타입. 순수 모듈 |
| `src/lib/fallback.ts` (+test) | Complete | 직업군별 36건 fallback, 템플릿+변주 |
| `src/lib/horoscope.ts` (+test) | Complete | `generateHoroscopesForJob`(코어) + `getDailyHoroscope`(캐시 래퍼) |
| `next.config.ts` | Complete | `cacheComponents: true` 추가 |
| `src/lib/zodiac.ts`, `jobs.ts`, `profile.ts`, `hooks/useProfile.ts` | Complete | 이전 단계, 변경 없음, 재사용 |
| `src/components/onboarding/**`, `src/app/**`, `src/styles/tokens.css` | Complete | 단계 4 |
| `src/components/horoscope/**` | Not Started | **단계 6**: Hero + 12별자리 목록 |
| `src/app/page.tsx` | Complete(단계4 상태) | 단계 6에서 `getDailyHoroscope` 연결 예정 |
| `.env.local` | — | ANTHROPIC_API_KEY 비어있음(gitignored) |

## Decisions Made

- **캐싱 API = `'use cache'` + `cacheLife('days')`** (플랜의 `unstable_cache` 대체) — 이유: Next 16.2.9가
  `unstable_cache`를 deprecated 처리, AGENTS.md가 deprecation 준수 지시. **부작용: `next.config.ts`에
  `cacheComponents: true` 전역 플래그 활성화**(빌드로 무해 확인). `cacheLife`는 `next/cache`에서 stable
  export(예전 `unstable_cacheLife` 아님).
- **생성 단위 = 직업군별 12개**(캐시 키 `(dateKey, job)`) — 플랜 본문 "36개 일괄"과 다름. 이유:
  `getDailyHoroscope(date, job)` 시그니처와 1:1, 안 보는 직업군 비용 0, 단일 톤이라 품질↑. 서버 공유
  캐시라 모든 방문자 동일 콘텐츠 + DB 불필요는 동일.
- **캐시 키는 `'YYYY-MM-DD'` 문자열**(`toDateKey`) — `Date` 객체를 'use cache' 키로 직접 쓰면 직렬화
  문제. 코어도 `dateKey: string`을 받음.
- **키 없음은 `process.env.ANTHROPIC_API_KEY` 직접 체크**(예외 catch 의존 X) — 결정적·테스트 용이.
- **스키마를 별도 파일**(`horoscope.schema.ts`)로 분리 — fallback·테스트가 SDK/캐시 의존 없이 import.
- **검증 범위 = 단위 테스트 + 빌드**(사용자 합의) — 실 Claude/화면 렌더는 단계 6. 임시 렌더 스모크는
  단계 6과 중복이라 생략.
- **fallback 문구 = 템플릿+변주**(36개 손수 문단 아님) — 별자리 누락 불가 보장 + 유지보수. 톤은 직업군별
  유지. (degraded 경로라 별자리 간 일부 반복 허용.)

## Blockers & Open Questions

- 실 Claude 생성은 ANTHROPIC_API_KEY 필요(`.env.local` 비어있음) — 단계 6 화면 검증 시 키 없으면 자연히
  fallback 12개가 렌더됨(플랜의 "API 키 없는 환경에서 fallback 렌더 확인"과 일치).
- fallback advice 문구는 AI(나)가 작성한 기본값 — 사용자 톤/표현 검수 미완(MVP 허용 범위).
- 알림 채널(Web Push/이메일/카카오)은 MVP 완료 후 재논의(보류 유지).

## Exact Next Step

**단계 6 (홈 화면)** 진행 — 사용자 승인 후 시작. 새 세션 권장(현 세션 컨텍스트·비용 큼).
`src/components/horoscope/**`(HeroHoroscope, HoroscopeList, HoroscopeCard, ZodiacBadge 등) + `src/app/page.tsx`
연결: 저장된 프로필의 별자리를 `getZodiacSign(birthdayToDate(profile.birthday))`로 파생 →
`getDailyHoroscope(new Date(), profile.jobGroup)`로 12별자리 운세를 받아 **내 별자리는 상단 Hero로 강조,
나머지는 하단 목록**으로 노출(내 별자리 카드는 목록 안에서도 활성 표시). 직업군 변경 시 전체 갱신.
주의: `getDailyHoroscope`는 **서버**에서 호출(Server Component), 프로필은 **클라이언트** localStorage —
경계 설계 필요(예: 클라가 jobGroup을 prop/검색파라미터로 넘기고 서버가 운세 fetch). 다크 코스믹/
에디토리얼 럭셔리 디자인 방향 유지(anti-template). AGENTS.md 경고대로 작성 전
`node_modules/next/dist/docs/`에서 관련 가이드(Server Components, 'use cache', dynamic) 확인.
TDD/검증 범위는 단계 시작 시 사용자와 합의.

## Environment & Setup Notes

- 설치: `npm --prefix /Users/chujihye/chooing/today-horoscope install` (cwd 드리프트 주의).
  브라우저: `npx playwright install chromium`.
- 검증: `npm test`(Jest 63) · `npm run build`(Next 16.2.9, "Cache Components enabled" 확인) ·
  `npx playwright test --project=chromium`(온보딩 5).
- Playwright 잔존 프로세스 타임아웃 시 `lsof -ti:3000 | xargs kill -9` 후 재시도.
- 실 Claude 생성은 `.env.local` ANTHROPIC_API_KEY 필요(없으면 fallback 경로로 동작).
- 프로젝트 메모리 `stage5-caching-decision.md`에 캐싱 결정 요약 기록됨.
