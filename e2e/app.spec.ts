import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

test('dashboard, review, quiz, and planner work end to end', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /today’s desk/i })).toBeVisible();
  await expect(page.getByText('Cell Biology', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: /review \d+ due/i }).click();
  await expect(page.getByRole('heading', { name: 'Review' })).toBeVisible();
  await page.getByRole('button', { name: /space or click to flip/i }).click();
  await page.getByRole('button', { name: /good/i }).click();
  await expect(page.getByText(/of \d+/)).toBeVisible();

  await page.goto('/quiz');
  await page.getByRole('button', { name: 'Start quiz' }).click();
  await expect(page.getByRole('heading', { name: 'Quiz' })).toBeVisible();
  for (let i = 0; i < 8; i += 1) {
    const choice = page.locator('.quiz-choice').first();
    if (await choice.count()) {
      await choice.click();
    } else {
      await page.getByLabel('Your answer').fill('answer');
    }
    const next = page.getByRole('button', { name: 'Next' });
    if (await next.count()) {
      await next.click();
    } else {
      await page.getByRole('button', { name: 'Submit quiz' }).click();
      break;
    }
  }
  await expect(page.getByText(/\/ \d+/)).toBeVisible();

  await page.goto('/planner');
  await page.getByLabel('Title').fill('History midterm');
  await page.getByLabel('Course').fill('HIST 110');
  await page.getByRole('button', { name: 'Save exam' }).click();
  await expect(page.getByText('History midterm')).toBeVisible();

  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
});

test('main pages pass axe checks', async ({ page }) => {
  for (const path of ['/', '/decks', '/review', '/quiz', '/planner', '/analytics', '/settings']) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, path).toEqual([]);
  }
});
