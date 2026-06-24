# 오늘의 운세 (Today's Horoscope) — MVP 구현 계획

## Context

직장인을 위한 "오늘의 운세" 웹사이트를 신규로 만든다. 일반 운세가 아니라 **직업군(기획자·개발자·디자이너)에 맞춘 조언**을 별자리 기준으로 제공하는 것이 차별점이다. 사용자는 첫 진입 시 생일과 직업군을 고르면 그 값이 저장되고, 재방문 시 저장값 기준으로 오늘의 운세가 바로 노출된다(언제든 수정 가능). Vercel에 배포한다.

**이번 범위 = MVP 웹앱만.** 알림(푸시/이메일/카카오)은 별도 인프라(DB·Cron)가 필요하므로 MVP가 끝난 뒤 어떤 채널로 할지 다시 결정한다.

핵심 설계 결정:
- **DB 불필요.** 사용자 상태는 `{ 생일, 직업군 }` 두 값뿐 → `localStorage`로 충분. Supabase는 알림 단계에서 도입.
- **AI 콘텐츠 + 무DB 캐싱.** 운세 텍스트는 Claude(`claude-haiku-4-5`)로 하루 1회 생성하되, Supabase/KV 대신 **Next.js Data Cache(`unstable_cache`, 24h revalidate)** 로 날짜별 캐시 → 모든 사용자가 같은 콘텐츠를 보고 하루 한 번만 생성(비용 최소).

## Tech Stack

- **Next.js (App Router) + TypeScript**, Vercel 배포
- **Tailwind CSS** + CSS custom properties(디자인 토큰)
- **Anthropic SDK** (`@anthropic-ai/sdk`), 모델 `claude-haiku-4-5`
- **Zod** — AI 출력 스키마 검증 + 입력 검증
- 상태: `localStorage`만 (DB 없음)
- 캐시: Next.js Data Cache (`unstable_cache`)
- PWA 매니페스트는 이번 범위 제외(알림 단계에서 도입).

## Architecture

```
사용자 브라우저
  localStorage { birthday, jobGroup }
        │
        ▼ 생일 → 별자리 파생 (순수 함수, 정적 날짜 테이블)
  /  (홈, Server Component)
        │ job 쿼리
        ▼
  getDailyHoroscope(date, job)   ← unstable_cache(revalidate: 86400)
        │ (캐시 미스 시 1회만 실행)
        ▼
  Claude haiku — 36개(12별자리×3직업) 배치 생성 → Zod 검증 → 캐시 저장
        │ (생성/검증 실패 시)
        ▼
  하드코딩 fallback 문구
```

## 데이터 모델 / 별자리 파생

- 직업군: `'planner' | 'developer' | 'designer'` (라벨: 기획자/개발자/디자이너)
- 별자리: 12개 enum + 각 별자리 날짜 범위 정적 테이블 → `getZodiacSign(birthday: Date): ZodiacSign` 순수 함수 (`lib/zodiac.ts`)
- 저장 형태: `localStorage["horoscope.profile"] = { birthday: "YYYY-MM-DD", jobGroup }`

## 콘텐츠 생성 (Claude)

- `lib/horoscope.ts`: `getDailyHoroscope(date, job)` — 해당 직업군의 **12별자리 전체**를 반환(`unstable_cache`). 화면에서 내 별자리를 Hero로, 나머지를 목록으로 사용.
- System 프롬프트: 직업군별 톤(기획자=우선순위·이해관계자, 개발자=집중·디버깅·코드리뷰, 디자이너=영감·피드백·디테일) + 가볍고 무해한 가드레일.
- 출력 스키마(Zod): `{ sign, job, advice(2~3문장), keyword(한 단어), luckyItem }`. 검증 실패 시 fallback.
- `lib/fallback.ts`: 별자리×직업 기본 문구.

## 운세 화면 구성 (중요)

내 별자리 하나만 보여주지 않는다. **선택한 직업군 기준으로 12별자리 전체를 목록으로 노출**한다.

- **상단 Hero(강조 카드)**: 내 별자리를 한 번 더 크게 강조 — 날짜, 별자리(아이콘+이름), 직업군, 조언 본문, 키워드, 럭키 아이템.
- **하단 목록 섹션**: 같은 직업군의 전체 12개 별자리 조언을 리스트/카드로 노출. 내 별자리 카드는 목록 안에서도 활성 표시.
- 직업군 변경 시 목록 전체 갱신.

## 디자인 방향 (anti-template)

- **다크 코스믹 / 에디토리얼 럭셔리**: 짙은 남보라 배경 + 미세 grain/별 텍스처, 세리프 헤드라인 + 산세리프 본문 페어링, 별자리 심볼 그래픽.
- 디자인 토큰은 CSS custom properties(`styles/tokens.css`)로 정의.
- 모션은 `transform`/`opacity`만, `prefers-reduced-motion` 존중.
- 시맨틱 HTML + 접근성(대비·키보드·포커스).

## 파일 구조

```
app/
  layout.tsx
  page.tsx
components/
  onboarding/   # ProfileForm, BirthdayInput, JobSelect
  horoscope/    # HeroHoroscope, HoroscopeList, HoroscopeCard, ZodiacBadge
  ui/
hooks/
  useProfile.ts
lib/
  zodiac.ts, horoscope.ts, fallback.ts, jobs.ts
styles/
  tokens.css, typography.css, global.css
```

## 작업 방식 (필수 준수)

- 계획 단계 단위로 구현, 작은 단위마다 커밋.
- 모호하면 즉시 중단·질문.
- 큰 단위 완료 후 사용자 승인 뒤 다음 진행.

## 구현 단계

0. 계획 문서화 (이 문서)
1. 프로젝트 셋업 — Next.js + TS + Tailwind, `.env*` gitignore, `ANTHROPIC_API_KEY` 자리
2. 도메인 로직 (TDD) — `lib/zodiac.ts`, `lib/jobs.ts` (경계값 테스트 포함)
3. 프로필 상태 — `hooks/useProfile.ts`
4. 온보딩 UI
5. 콘텐츠 생성 — `lib/horoscope.ts`, `lib/fallback.ts`
6. 홈 화면 — Hero + 12별자리 목록
7. 디자인 토큰 + 반응형
8. 마무리 검증

## 알림: 다음 단계 (MVP 완료 후 결정)

- **Web Push (PWA+VAPID+Vercel Cron)**: 무료·자체완결, iOS는 홈화면 설치 필요(16.4+).
- **이메일 (Resend 등 + Cron)**: 모든 기기 안정적, 설치 불필요.
- **카카오 알림톡/친구톡**: 한국 도달 최고, 비즈니스 채널·템플릿 승인 비용 큼.
- 어느 쪽이든 구독정보 저장 위해 **Supabase 도입**이 트리거됨.

## 검증

- 단위 테스트: `lib/zodiac.ts` 경계값, `lib/jobs.ts`, Zod 스키마. 커버리지 80%+.
- AI 경로: API 키 없는 환경에서 fallback 렌더 확인.
- 수동 E2E: 온보딩 → 저장 → 노출 → 새로고침 유지 → 수정 반영 → 직업군 3종 톤 차이.
- 반응형/접근성: 320·768·1024·1440, 키보드·focus·reduced-motion.
- 빌드: `npm run build` 통과. Vercel 프리뷰 + `ANTHROPIC_API_KEY` 설정.
