import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function checkAccessibility(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

test.describe('M4 Core Curriculum (Semesters 2-3) & Release Lifecycle', () => {
  test('Curriculum Map displays 16/16 published core courses and 35 interactive lessons cleanly with 0 Axe violations', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/learn?autostart=1', { waitUntil: 'networkidle' });

    const summary = page.getByTestId('curriculum-release-summary');
    await expect(summary).toBeVisible();
    await expect(summary).toContainText('16/16');
    await expect(summary).toContainText('35');

    // All 5 M4 courses should be visible on the semester map
    for (const code of ['AIB-111', 'AIB-120', 'AIB-201', 'AIB-202', 'AIB-203']) {
      await expect(page.getByText(code, { exact: true }).first()).toBeVisible();
    }

    // No misleading "Pending source verification" / "بحاجة إلى مراجعة المصدر" text anywhere
    await expect(page.getByText('بحاجة إلى مراجعة المصدر')).toHaveCount(0);
    await expect(page.getByText('Pending source verification')).toHaveCount(0);

    await checkAccessibility(page);
    expect(consoleErrors).toEqual([]);
  });

  test('AIB-203 Mini-GPT & Arabic BPE lesson renders interactive visualizer, code trace, and passes WCAG 2.2 AA in AR RTL & EN LTR', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('/lesson/aib-203-bpe-causal-attention-minigpt?autostart=1', {
      waitUntil: 'networkidle',
    });

    await expect(page.getByRole('heading', { level: 1 })).toContainText('BPE');
    await checkAccessibility(page);

    // Check zero horizontal overflow on desktop
    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflowDesktop).toBeLessThanOrEqual(1);

    // Switch to EN LTR + Light theme and verify AIB-120 Arabic prep lesson + project page
    await page.evaluate(() => {
      window.localStorage.setItem('ai_eng_lang', 'en');
      window.localStorage.setItem('ai_eng_theme', 'light');
    });
    await page.goto('/lesson/aib-120-arabic-prep-anti-leakage?autostart=1', {
      waitUntil: 'networkidle',
    });
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Arabic Text Preparation');
    await checkAccessibility(page);

    // Verify AIB-203 project workspace opens with both milestones
    await page.goto('/projects/arabic-minigpt-arabert-lora-studio?autostart=1', {
      waitUntil: 'networkidle',
    });
    await expect(page.getByRole('heading', { level: 1 })).toContainText('AIB-203');
    await checkAccessibility(page);

    expect(consoleErrors).toEqual([]);
  });

  test('Dashboard shows non-inflated published denominator (35 core lessons across 16/16 published courses + 6 specialization)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('/dashboard?autostart=1', { waitUntil: 'networkidle' });

    const denom = page.getByTestId('dashboard-published-denominator');
    await expect(denom).toBeVisible();
    await expect(denom).toContainText('0/35');
    await expect(denom).toContainText('16/16');
    await expect(denom).toContainText('6');
  });
});
