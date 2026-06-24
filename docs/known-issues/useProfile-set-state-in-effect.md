# Known Issue: `react-hooks/set-state-in-effect` (의도된 동기 setState)

- **이슈:** [#2](https://github.com/chooing/today-horoscope/issues/2)
- **규칙:** `react-hooks/set-state-in-effect` (eslint-config-next)
- **상태:** 국소 억제(`eslint-disable-next-line`) + 사유 주석으로 처리. **버그 아님.**

## 무엇

`npm run lint`이 effect 본문에서의 동기 `setState` 호출 2곳을 에러로 보고한다:

| 위치 | 호출 | 의도 |
| ---- | ---- | ---- |
| `src/hooks/useProfile.ts` | `setProfile(...)` | SSR-안전 localStorage 읽기 |
| `src/components/horoscope/HoroscopeHome.tsx:38` | `setStatus('loading')` | 직업군 전환 시 스켈레톤 즉시 리셋 |

규칙은 "effect 본문의 동기 setState는 연쇄 렌더(cascading render)를 유발할 수 있다"고 경고한다.

## 왜 버그가 아닌가

- **`useProfile`** — `localStorage`는 서버에 없으므로 초기 렌더는 `null`/`false`로 시작하고, 마운트 후
  effect에서 읽어 동기화한다. `isLoaded`로 미로딩 상태를 구분해 hydration mismatch를 막는 표준 클라이언트
  전용 데이터 패턴이다. 연쇄 렌더 1회는 의도된 비용이고 `OnboardingGate`의 `!isLoaded` 스켈레톤이 이를 가린다.
  (`setIsLoaded`는 규칙이 플래그하지 않는다 — `setProfile` 한 줄만 억제.)
- **`HoroscopeHome`** — `job`이 바뀌면 이전 직업군의 운세 대신 즉시 스켈레톤을 보여주기 위한 동기 리셋이다.
  E2E로 검증된 job-switch 새로고침 UX. `.then()`/`.catch()` 콜백 내 setState는 규칙에 걸리지 않고, effect 본문의
  `setStatus('loading')` 한 줄만 해당한다.

## 선재 여부 / 빌드 영향

- `useProfile`은 단계 0~4부터 존재(`9d7256c`에서 재현). `HoroscopeHome`은 단계 6에서 추가된 코드.
- 두 건 모두 이전 핸드오프가 `npm run lint`를 돌리지 않아 드러나지 않았다.
- `next build`는 이 규칙을 빌드 실패로 보지 않으므로 빌드는 계속 통과한다.

## 정석 해법 (백로그)

- `useProfile`: `useSyncExternalStore`로 마이그레이션해 effect 내 setState 제거. 단계 4 변경 범위가 커 보류.
- `HoroscopeHome`: `job`을 `key`로 주거나 status를 파생해 동기 리셋 제거 가능하나, 검증된 마운팅/로딩 UX를
  건드리므로 보류.

두 건 모두 동작 변경 없이 국소 억제로 CI를 green으로 유지하고, 정식 수정은 #2에서 추적한다.
