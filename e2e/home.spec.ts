import { test, expect } from '@playwright/test';

// 저장된 프로필이 있는 재방문 상태를 localStorage 시드로 만든다(온보딩 단계 생략).
// 1990-08-10 → 사자자리, 직업군 개발자. (API 키 없으면 fallback 12건이 결정적으로 렌더된다.)
const STORAGE_KEY = 'horoscope.profile';
const PROFILE = { birthday: '1990-08-10', jobGroup: 'developer' };

test.beforeEach(async ({ page }) => {
  // addInitScript는 새로고침마다 재실행되므로, 이미 값이 있으면 덮어쓰지 않는다
  // (앱이 저장한 직업군 변경이 reload 후에도 살아남아야 영속성 검증이 가능하다).
  await page.addInitScript(
    ([key, value]) => {
      if (!window.localStorage.getItem(key)) window.localStorage.setItem(key, value);
    },
    [STORAGE_KEY, JSON.stringify(PROFILE)],
  );
});

test('내 별자리를 Hero로, 12별자리를 목록으로(내 카드 활성) 보여준다', async ({ page }) => {
  await page.goto('/');

  // Hero = 사자자리(내 별자리).
  await expect(page.getByRole('heading', { name: '사자자리' })).toBeVisible();

  // 목록은 12개, 내 별자리 카드만 활성("내 별자리" 뱃지 1개).
  await expect(page.getByRole('listitem')).toHaveCount(12);
  await expect(page.getByText('내 별자리')).toHaveCount(1);
});

test('직업군을 바꾸면 운세 전체가 갱신되고 새로고침 후에도 유지된다', async ({ page }) => {
  await page.goto('/');

  const hero = page.getByRole('region', { name: '사자자리' });
  // 개발자 사자자리 fallback 키워드.
  await expect(hero.getByText('집중')).toBeVisible();

  // 디자이너로 전환 → 전체 갱신(Hero 키워드가 디자이너 톤으로 바뀐다).
  // sr-only 라디오 대신 보이는 세그먼트 라벨을 클릭한다.
  await page.getByText('디자이너', { exact: true }).click();
  await expect(page.getByRole('region', { name: '사자자리' }).getByText('영감')).toBeVisible();
  await expect(page.getByRole('radio', { name: '디자이너' })).toBeChecked();

  // 새로고침해도 디자이너 유지(localStorage 영속).
  await page.reload();
  await expect(page.getByRole('radio', { name: '디자이너' })).toBeChecked();
  await expect(page.getByRole('heading', { name: '사자자리' })).toBeVisible();
});

// 그리드 반응형: 320→1열, 768→2열(sm), 1024/1440→3열(lg). 가로 오버플로 없음.
for (const { width, cols } of [
  { width: 320, cols: 1 },
  { width: 768, cols: 2 },
  { width: 1024, cols: 3 },
  { width: 1440, cols: 3 },
]) {
  test(`${width}px에서 ${cols}열 그리드 + 오버플로 없음`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: '사자자리' })).toBeVisible();

    const trackCount = await page
      .getByRole('list')
      .evaluate((ul) => getComputedStyle(ul).gridTemplateColumns.split(' ').length);
    expect(trackCount).toBe(cols);

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });
}
