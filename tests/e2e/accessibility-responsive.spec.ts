import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = [
  { path: '/', name: 'home' },
  { path: '/learn', name: 'curriculum' },
  { path: '/course/linux-environment', name: 'course-aib100' },
  { path: '/lesson/aib-100-linux-files-terminal', name: 'lesson-1' },
  { path: '/lab/linux-aib100', name: 'lab-linux' },
  { path: '/projects/linux-ai-service-scaffold', name: 'project-aib100' },
  { path: '/review', name: 'review' },
  { path: '/dashboard', name: 'dashboard' },
  { path: '/profile', name: 'profile' },
  { path: '/author', name: 'author' },
];

const VIEWPORTS = [
  { width: 360, height: 800, label: '360x800' },
  { width: 390, height: 844, label: '390x844' },
  { width: 768, height: 1024, label: '768x1024' },
  { width: 1024, height: 768, label: '1024x768' },
  { width: 1440, height: 900, label: '1440x900' },
];

const SCREENSHOT_DIR = fs.existsSync('/.aistudio')
  ? '/.aistudio/artifacts/computer_use'
  : path.join(process.cwd(), 'test-results', 'screenshots');

test.describe('WCAG 2.2 AA Accessibility, Keyboard & Responsive Reliability', () => {
  test('all 10 key routes pass Axe WCAG 2.2 AA in AR RTL (dark) and EN LTR (light) with zero console errors', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // Pass 0: First-visit OS Onboarding Canvas (AR RTL Dark)
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const onboardingAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(onboardingAxe.violations, 'Axe violations on OS Onboarding (AR Dark)').toEqual([]);

    // Pass 1: Default AR RTL Dark across all 10 routes (past onboarding via ?autostart=1)
    await page.goto('/?autostart=1');
    for (const r of ROUTES) {
      await page.goto(r.path);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(results.violations, `Axe violations on ${r.path} (AR Dark)`).toEqual([]);
    }

    // Pass 2: EN LTR Light across all 10 routes
    await page.evaluate(() => {
      window.localStorage.setItem('ai_eng_lang', 'en');
      window.localStorage.setItem('ai_eng_theme', 'light');
    });
    await page.goto('/');

    for (const r of ROUTES) {
      await page.goto(r.path);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(results.violations, `Axe violations on ${r.path} (EN Light)`).toEqual([]);
    }

    expect(errors).toEqual([]);
  });

  test('keyboard navigation: Skip Link, Mobile Drawer Escape focus return, and Quiz radiogroup arrow keys', async ({
    page,
  }) => {
    // Desktop Skip Link check
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?autostart=1');
    await page.keyboard.press('Tab');
    const skipFocused = await page.evaluate(
      () => document.activeElement?.classList.contains('skip-link') ?? false
    );
    expect(skipFocused).toBe(true);
    await page.keyboard.press('Enter');
    const mainFocused = await page.evaluate(() => document.activeElement?.id === 'main-content');
    expect(mainFocused).toBe(true);

    // Mobile drawer Escape & focus return
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const menuBtn = page.locator('header button[aria-expanded]').first();
    await menuBtn.click();
    await expect(menuBtn).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
    const menuRefocused = await page.evaluate(
      () => document.activeElement?.getAttribute('aria-expanded') === 'false'
    );
    expect(menuRefocused).toBe(true);

    // Quiz radiogroup ArrowDown keyboard support on Review Sample Bank
    await page.goto('/review');
    await page.getByRole('tab', { name: /بنك الأسئلة|Sample Bank/i }).click();
    const firstRadio = page.getByRole('radio').first();
    await firstRadio.focus();
    await page.keyboard.press('ArrowDown');
    const secondChecked = await page.getByRole('radio').nth(1).getAttribute('aria-checked');
    expect(secondChecked).toBe('true');
  });

  test('zero horizontal overflow across all 5 viewports and 200% zoom reflow + capture screenshots', async ({
    page,
  }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    const criticalRoutes = [
      '/',
      '/learn',
      '/lesson/aib-100-linux-files-terminal',
      '/lab/linux-aib100',
      '/projects/linux-ai-service-scaffold',
      '/review',
      '/dashboard',
      '/profile',
      '/author',
    ];

    // Complete onboarding once via ?autostart=1 so all 9 main routes render across viewports
    await page.goto('/?autostart=1');
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const routePath of criticalRoutes) {
        await page.goto(routePath);
        await page.waitForLoadState('networkidle');
        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          return doc.scrollWidth - doc.clientWidth;
        });
        expect(overflow, `Horizontal overflow on ${routePath} at ${vp.label}`).toBeLessThanOrEqual(1);
      }
    }

    // 200% zoom reflow check (1280 / 2 = 640px CSS viewport width)
    await page.setViewportSize({ width: 640, height: 450 });
    for (const routePath of ['/', '/lesson/aib-100-linux-files-terminal', '/lab/linux-aib100', '/author']) {
      await page.goto(routePath);
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        return doc.scrollWidth - doc.clientWidth;
      });
      expect(overflow, `200% zoom reflow overflow on ${routePath}`).toBeLessThanOrEqual(1);
    }

    // Save representative desktop (1440x900) and mobile (390x844) screenshots for visual inspection
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-home-ar-dark.png'), fullPage: false });
    await page.goto('/lesson/aib-100-linux-files-terminal');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-lesson-ar-dark.png'), fullPage: false });
    await page.goto('/author');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-author-ar-dark.png'), fullPage: false });

    await page.evaluate(() => {
      window.localStorage.setItem('ai_eng_lang', 'en');
      window.localStorage.setItem('ai_eng_theme', 'light');
    });
    await page.goto('/dashboard');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-dashboard-en-light.png'), fullPage: false });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-home-en-light.png'), fullPage: false });
    await page.goto('/lesson/aib-100-linux-files-terminal');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-lesson-en-light.png'), fullPage: false });
  });
});
