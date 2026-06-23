import { test, expect } from '@playwright/test';

// 각 테스트는 새 브라우저 컨텍스트 → localStorage가 비어 있어 "첫 진입" 상태로 시작한다.

test('first visit shows the onboarding form, saves, persists, and edits', async ({ page }) => {
  await page.goto('/');

  // 첫 진입 → 폼 노출.
  await expect(page.getByLabel('생일')).toBeVisible();
  await expect(page.getByRole('radio', { name: '개발자' })).toBeVisible();

  // 입력 후 저장.
  await page.getByLabel('생일').fill('1990-03-21');
  await page.getByText('개발자', { exact: true }).click();
  await page.getByRole('button', { name: '오늘의 운세 시작하기' }).click();

  // 요약 노출 — 1990-03-21 → 양자리, 개발자.
  await expect(page.getByRole('heading', { name: '양자리' })).toBeVisible();
  await expect(page.getByText('개발자 · 1990년 3월 21일')).toBeVisible();

  // 새로고침해도 유지(localStorage).
  await page.reload();
  await expect(page.getByRole('heading', { name: '양자리' })).toBeVisible();

  // 수정 → 직업군 변경 → 저장 반영.
  await page.getByRole('button', { name: '수정하기' }).click();
  await expect(page.getByLabel('생일')).toHaveValue('1990-03-21');
  await page.getByText('기획자', { exact: true }).click();
  await page.getByRole('button', { name: '저장하기' }).click();

  await expect(page.getByText('기획자 · 1990년 3월 21일')).toBeVisible();
  await expect(page.getByRole('heading', { name: '양자리' })).toBeVisible();
});

test('blocks submission with inline errors when fields are empty', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: '오늘의 운세 시작하기' }).click();

  await expect(page.getByText('생일을 입력해주세요.')).toBeVisible();
  await expect(page.getByText('직업군을 선택해주세요.')).toBeVisible();
});

for (const width of [320, 768, 1440]) {
  test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.getByLabel('생일')).toBeVisible();

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });
}
