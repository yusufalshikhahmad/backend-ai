import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const M6_ROUTES = [
  { path: '/reference?autostart=1', testId: 'reference-hub-page' },
  { path: '/lesson/aib-304-latency-vram-kv-quantization?autostart=1', testId: null },
  { path: '/lesson/aib-402-owasp-llm-injection-sandboxing?autostart=1', testId: null },
  { path: '/projects/ai-backend-production-capstone?autostart=1', testId: null },
];

test.describe('M6: Semester 4 Production Engineering, Capstone & Reference Hub', () => {
  test('Curriculum Map displays 16/16 published core courses and navigates directly to Reference Hub', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/learn?autostart=1', { waitUntil: 'networkidle' });

    await expect(page.getByTestId('curriculum-release-summary')).toContainText('16/16');
    await expect(page.getByTestId('curriculum-release-summary')).toContainText('35');
    for (const code of ['AIB-303', 'AIB-304', 'AIB-401', 'AIB-402', 'AIB-490']) {
      await expect(page.getByText(code, { exact: true }).first()).toBeVisible();
    }

    await page.getByTestId('curriculum-open-reference-btn').click();
    await expect(page.getByTestId('reference-hub-page')).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test('Reference Hub supports live AR & EN search, course filtering, category tabs, and Interview Q&A expansion', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/reference?autostart=1', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('reference-hub-page')).toBeVisible();

    // All 4 appendix sections visible initially
    await expect(page.getByTestId('reference-glossary-section')).toBeVisible();
    await expect(page.getByTestId('reference-interview-section')).toBeVisible();
    await expect(page.getByTestId('reference-resources-section')).toBeVisible();
    await expect(page.getByTestId('reference-cheatsheet-section')).toBeVisible();

    // Search in English for PagedAttention
    await page.getByTestId('reference-hub-search').fill('PagedAttention');
    await expect(page.getByTestId('reference-glossary-section')).toContainText('PagedAttention');
    await expect(page.getByTestId('reference-resources-section')).toContainText('vLLM');

    // Search in Arabic for Prompt Injection
    await page.getByTestId('reference-hub-search').fill('حقن الأوامر');
    await expect(page.getByTestId('reference-interview-section')).toContainText('AIB-402');

    // Clear search and test Interview tab + Q&A expansion
    await page.getByTestId('reference-hub-search').fill('');
    await page.getByTestId('reference-tab-interview').click();
    await expect(page.getByTestId('reference-glossary-section')).toHaveCount(0);
    await expect(page.getByTestId('reference-interview-section')).toBeVisible();

    await page.getByTestId('interview-toggle-qa-09-nginx-sse').click();
    await expect(page.getByTestId('interview-answer-qa-09-nginx-sse')).toContainText('proxy_buffering off');

    // Filter by AIB-401 on cheatsheet tab
    await page.getByTestId('reference-tab-cheatsheet').click();
    await page.getByTestId('reference-course-filter').selectOption('AIB-401');
    await expect(page.getByTestId('reference-cheatsheet-section')).toContainText('curl');

    expect(consoleErrors).toEqual([]);
  });

  test('Zero Axe WCAG 2.2 AA violations and zero horizontal overflow across M6 routes in AR RTL Dark & EN LTR Light', async ({
    page,
  }) => {
    for (const mode of [
      { lang: 'ar', theme: 'dark' },
      { lang: 'en', theme: 'light' },
    ] as const) {
      await page.addInitScript(
        ({ l, t }) => {
          window.localStorage.setItem('ai_eng_lang', l);
          window.localStorage.setItem('ai_eng_theme', t);
        },
        { l: mode.lang, t: mode.theme }
      );

      for (const route of M6_ROUTES) {
        await page.goto(route.path, { waitUntil: 'networkidle' });
        if (route.testId) {
          await expect(page.getByTestId(route.testId)).toBeVisible();
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
        );
        expect(overflow, `Horizontal overflow on ${route.path} (${mode.lang}/${mode.theme})`).toBe(false);

        const axeResults = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
          .analyze();
        expect(
          axeResults.violations,
          `Axe violations on ${route.path} (${mode.lang}/${mode.theme}): ${JSON.stringify(axeResults.violations.map((v) => v.id))}`
        ).toEqual([]);
      }
    }
  });
});
