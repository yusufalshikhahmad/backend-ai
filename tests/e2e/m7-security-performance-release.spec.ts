import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('M7: Security Headers, Lazy Route Performance & Release Readiness', () => {
  test('Server enforces CSP, nosniff, COOP, Referrer-Policy, Permissions-Policy, and API no-store headers without X-Powered-By', async ({
    request,
  }) => {
    const pageRes = await request.get('/');
    expect(pageRes.status()).toBe(200);
    const headers = pageRes.headers();
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['cross-origin-opener-policy']).toBe('same-origin-allow-popups');
    expect(headers['content-security-policy']).toContain("default-src 'self'");
    expect(headers['content-security-policy']).toContain("object-src 'none'");
    expect(headers['x-powered-by']).toBeUndefined();

    const apiRes = await request.get('/api/v1/health');
    expect(apiRes.status()).toBe(200);
    expect(apiRes.headers()['cache-control']).toBe('no-store');
    expect(await apiRes.json()).toEqual({ ok: true, service: 'ai-engineering-academy' });
  });

  test('Code-split lazy routes hydrate seamlessly across core, specialization, Reference Hub, and 404 Found AI with zero console or CSP errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    const routeChecks: Array<{ path: string; headingOrTestId: string; isTestId?: boolean }> = [
      { path: '/?autostart=1', headingOrTestId: 'h1' },
      { path: '/learn?autostart=1', headingOrTestId: 'curriculum-release-summary', isTestId: true },
      { path: '/tracks/advanced-nlp?autostart=1', headingOrTestId: 'advanced-nlp-track-page', isTestId: true },
      { path: '/reference?autostart=1', headingOrTestId: 'reference-hub-page', isTestId: true },
      { path: '/lab/arabic-nlp-studio?autostart=1', headingOrTestId: 'arabic-nlp-studio-lab', isTestId: true },
      { path: '/assistant?autostart=1', headingOrTestId: 'h1' },
    ];

    for (const check of routeChecks) {
      await page.goto(check.path, { waitUntil: 'networkidle' });
      if (check.isTestId) {
        await expect(page.getByTestId(check.headingOrTestId)).toBeVisible();
      } else {
        await expect(page.locator(check.headingOrTestId).first()).toBeVisible();
      }
    }

    expect(errors).toEqual([]);
  });

  test('404 Found AI exposes "What will be sent?" transparency inspector, page-context opt-out, and renders GFM tables + LaTeX math cleanly with 0 Axe violations', async ({
    page,
  }) => {
    let capturedSystemText = '';
    await page.route('https://generativelanguage.googleapis.com/**', async (route) => {
      if (!route.request().url().includes(':streamGenerateContent')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ candidates: [{ content: { parts: [{ text: 'OK' }] } }] }),
        });
        return;
      }

      const body = route.request().postDataJSON() as {
        systemInstruction?: { parts?: Array<{ text?: string }> };
      };
      capturedSystemText = body.systemInstruction?.parts?.[0]?.text ?? '';

      const markdownReply = [
        '| Tokenizer | Fertility |',
        '| --- | --- |',
        '| **AraBERT** | `1.2` |',
        '',
        '$$\\text{RRF}(d) = \\sum \\frac{1}{k + r_i(d)}$$',
        '',
        'Complexity is $O(N \\log N)$ and costs $10.',
      ].join('\n');

      const sseBody = [
        `data: ${JSON.stringify({
          candidates: [{ content: { parts: [{ text: markdownReply }] } }],
        })}`,
        '',
      ].join('\n');

      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        headers: { 'access-control-allow-origin': '*' },
        body: sseBody,
      });
    });

    await page.goto('/assistant?autostart=1', { waitUntil: 'networkidle' });

    // Enter session-only mock Gemini key and commit via Test Connection
    await page.getByTestId('assistant-tab-providers').click();
    await page.getByTestId('provider-api-key-input').fill('AIzaSyTestTableMathKey123456789012345');
    await page.getByTestId('test-connection-btn').click();
    await expect(page.getByTestId('active-key-status')).toBeVisible();
    await page.getByTestId('assistant-tab-chat').click();

    // Open "What will be sent?" transparency inspector and verify opt-out checkbox
    await page.getByTestId('assistant-what-sent-toggle').click();
    await expect(page.getByTestId('assistant-what-sent-panel')).toBeVisible();
    await expect(page.getByTestId('assistant-what-sent-panel')).toContainText('0 bytes → Academy Server');

    const shareCheckbox = page.getByTestId('assistant-share-context-checkbox');
    await expect(shareCheckbox).toBeChecked();
    await shareCheckbox.uncheck();
    await expect(shareCheckbox).not.toBeChecked();

    // Send prompt and verify table + display math + inline math render cleanly
    await page.getByTestId('assistant-chat-input').fill('Show Arabic tokenizer fertility table and RRF formula');
    await page.getByTestId('assistant-send-btn').click();

    await expect(page.getByTestId('safe-markdown-table')).toBeVisible();
    await expect(page.getByTestId('safe-markdown-table')).toContainText('AraBERT');
    await expect(page.getByTestId('safe-markdown-display-math')).toBeVisible();
    await expect(page.getByTestId('safe-markdown-display-math')).toContainText('∑');
    await expect(page.getByTestId('safe-markdown-inline-math')).toBeVisible();
    expect(capturedSystemText).not.toContain('Active Lesson:');

    // Verify WCAG 2.2 AA with table, LaTeX math, and expanded transparency inspector visible
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axe.violations).toEqual([]);
  });
});

