import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES_TO_CHECK = [
  { path: '/tracks/advanced-nlp?autostart=1', testId: 'advanced-nlp-track-page' },
  { path: '/lab/arabic-nlp-studio?autostart=1', testId: 'arabic-nlp-studio-lab' },
  { path: '/lesson/nlp-b-unicode-orthography-morphology-dialects?autostart=1', testId: null },
  { path: '/projects/nlp-ar-intelligence-service?autostart=1', testId: null },
];

test.describe('M5: Advanced NLP & Arabic Language Intelligence Specialization', () => {
  test('Curriculum map keeps 16/16 core denominator honest and renders TRACK-NLP-AR section below Semester 4', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/learn?autostart=1', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('curriculum-release-summary')).toContainText('16/16');
    const nlpSection = page.getByTestId('curriculum-advanced-nlp-section');
    await expect(nlpSection).toBeVisible();
    await expect(nlpSection).toContainText('NLP-A');
    await expect(nlpSection).toContainText('NLP-F');

    await page.getByTestId('curriculum-open-nlp-track-btn').click();
    await expect(page.getByTestId('advanced-nlp-track-page')).toBeVisible();
    await expect(page.getByTestId('advanced-nlp-modules-grid')).toContainText('NLP-A');
    await expect(page.getByTestId('advanced-nlp-modules-grid')).toContainText('NLP-F');
    expect(consoleErrors).toEqual([]);
  });

  test('Arabic NLP Studio lab supports all 3 interactive diagnostic tabs with live state updates', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/lab/arabic-nlp-studio?autostart=1', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('arabic-nlp-studio-lab')).toBeVisible();

    // Tab 1: Destructive folding triggers explicit collision warning
    await expect(page.getByTestId('arabic-norm-warnings')).toHaveCount(0);
    await page.getByTestId('norm-flag-foldTaaMarbuta').check();
    await expect(page.getByTestId('arabic-norm-warnings')).toBeVisible();
    await expect(page.getByTestId('clitic-stem-output')).toContainText('مستشفيات');

    // Tab 2: Tokenizer Fertility comparator renders 3 profiles
    await page.getByTestId('arabic-nlp-tab-fertility_cost').click();
    await expect(page.getByTestId('fertility-comparison-grid')).toBeVisible();
    await expect(page.getByTestId('fertility-score-english_bpe_32k')).toBeVisible();
    await expect(page.getByTestId('fertility-score-arabic_specialized')).toBeVisible();

    // Tab 3: BIO subword alignment + Hybrid RRF error-slice uplift
    await page.getByTestId('arabic-nlp-tab-bio_hybrid_eval').click();
    await expect(page.getByTestId('bio-pipeline-status')).toContainText('⚠');
    await page.getByTestId('bio-split-clitic-toggle').check();
    await expect(page.getByTestId('bio-pipeline-status')).toContainText('✓');

    await expect(page.getByTestId('hybrid-recall-metric')).toContainText('25%');
    await page.getByTestId('retrieval-mode-hybrid_rrf').click();
    await expect(page.getByTestId('hybrid-recall-metric')).toContainText('100%');

    // Mark lab complete
    await page.getByTestId('arabic-nlp-complete-btn').click();
    expect(consoleErrors).toEqual([]);
  });

  test('Zero Axe WCAG 2.2 AA violations and zero horizontal overflow across M5 routes in AR RTL Dark & EN LTR Light', async ({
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

      for (const route of ROUTES_TO_CHECK) {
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
