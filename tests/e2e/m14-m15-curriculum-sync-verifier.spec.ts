import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('M1.4 Core Curriculum & M1.5 Cloud Sync / GitHub Verifier', () => {
  test('M1.4 lessons, 5 Python sandbox challenges, and 6 projects render cleanly', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/lesson/aib-101-python-data-engineering?autostart=1');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/lesson/aib-301-llm-apis-tool-calling?autostart=1');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/lab/python-sandbox?autostart=1');
    await expect(page.getByText(/0\s*\/\s*5/)).toBeVisible();

    await page.goto('/projects?autostart=1');
    await expect(page.getByText('AIB-100', { exact: true })).toBeVisible();
    await expect(page.getByText('AIB-302', { exact: true })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('M1.5 API security gates enforce auth and reject SSRF URLs', async ({ request }) => {
    const healthRes = await request.get('/api/v1/health');
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.ok).toBe(true);

    // Unauthenticated requests to user-data routes must return 401
    expect((await request.get('/api/v1/progress')).status()).toBe(401);
    expect(
      (
        await request.post('/api/v1/progress/import-local', {
          data: { learnerState: {} },
        })
      ).status()
    ).toBe(401);
    expect((await request.delete('/api/v1/account')).status()).toBe(401);

    // SSRF / non-GitHub URLs must be rejected with 400
    for (const badUrl of [
      'http://127.0.0.1:3000/api/v1/health',
      'https://169.254.169.254/latest/meta-data',
      'https://evil.example.com/owner/repo',
    ]) {
      const res = await request.post('/api/v1/projects/verify-github', {
        data: { repoUrl: badUrl, projectSlug: 'aib-100-project' },
      });
      expect(res.status()).toBe(400);
    }
  });

  test('M1.5 Profile Cloud Sync panel and Projects GitHub Verifier UI pass WCAG 2.2 AA', async ({ page }) => {
    await page.goto('/profile?autostart=1');
    await expect(page.getByTestId('profile-cloud-sync-section')).toBeVisible();
    await expect(page.getByTestId('profile-google-signin-btn')).toBeVisible();
    await expect(page.getByTestId('navbar-signin-btn')).toBeVisible();

    const profileAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(profileAxe.violations).toEqual([]);

    // Projects GitHub Verifier UI + validation error + mocked successful report
    await page.goto('/projects/linux-ai-service-scaffold?autostart=1');
    const urlInput = page.locator('#project-artifact-url');
    await urlInput.fill('https://evil.example.com/not-github/repo');
    await page.getByTestId('verify-github-repo-btn').click();
    await expect(page.getByTestId('github-verifier-error')).toBeVisible();

    // Intercept verify-github with a clean rubric report to verify full UI rendering deterministically
    await page.route('**/api/v1/projects/verify-github', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          report: {
            owner: 'student',
            repo: 'aib-100-service',
            canonicalUrl: 'https://github.com/student/aib-100-service',
            defaultBranch: 'main',
            verifiedAt: new Date().toISOString(),
            totalFilesScanned: 18,
            passedCount: 6,
            totalChecks: 6,
            scorePercent: 100,
            hasCriticalLeak: false,
            verdict: 'pass',
            checks: [
              {
                id: 'no_env_leak',
                severity: 'critical',
                passed: true,
                label: { ar: 'خلو المستودع من ملفات أسرار مسرّبة', en: 'No leaked secrets' },
                detail: { ar: 'ممتاز! لا توجد ملفات .env مسرّبة.', en: 'Clean! No leaked .env files.' },
                evidenceLinks: [],
              },
              {
                id: 'has_readme',
                severity: 'required',
                passed: true,
                label: { ar: 'وجود README.md', en: 'README.md present' },
                detail: { ar: 'تم العثور على README.md.', en: 'README.md found.' },
                evidenceLinks: [
                  {
                    path: 'README.md',
                    url: 'https://github.com/student/aib-100-service/blob/main/README.md',
                  },
                ],
              },
            ],
          },
        }),
      });
    });

    await urlInput.fill('https://github.com/student/aib-100-service');
    await page.getByTestId('verify-github-repo-btn').click();
    await expect(page.getByTestId('github-verifier-report')).toBeVisible();
    await expect(page.getByTestId('github-verifier-report')).toContainText('student/aib-100-service');
    await expect(page.getByTestId('github-verifier-report')).toContainText('6/6 (100%)');

    const projectAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(projectAxe.violations).toEqual([]);
  });
});
