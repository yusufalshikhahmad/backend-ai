import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const TEST_API_KEY = 'AIzaSyTestByokZeroLeakKey9876543210';

test.describe('M2 — 404 Found AI BYOK, Encrypted Vault, Contextual Drawer & WCAG 2.2 AA', () => {
  test('verifies /assistant WCAG 2.2 AA (AR RTL Dark & EN LTR Light), direct BYOK streaming, and zero backend key leak', async ({
    page,
  }) => {
    const errors: string[] = [];
    const backendRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });
    page.on('request', (req) => {
      const url = req.url();
      if (url.includes('/api/v1/')) {
        backendRequests.push(`${req.method()} ${url} ${req.postData() ?? ''}`);
      }
    });

    // Mock Gemini REST endpoints directly in browser (zero real keys needed)
    let capturedGeminiHeaderKey = '';
    let capturedGeminiUrl = '';
    await page.route('https://generativelanguage.googleapis.com/**', async (route) => {
      const req = route.request();
      capturedGeminiHeaderKey = req.headers()['x-goog-api-key'] ?? '';
      capturedGeminiUrl = req.url();

      if (req.url().includes(':streamGenerateContent')) {
        const sseBody = [
          `data: ${JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [{ text: '## Absolute vs Relative Paths\n\nAlways anchor model paths using `APP_ROOT`:\n\n```bash\npwd && ls -la\n```' }],
                },
              },
            ],
          })}`,
          '',
        ].join('\n');

        await route.fulfill({
          status: 200,
          contentType: 'text/event-stream; charset=utf-8',
          headers: {
            'access-control-allow-origin': '*',
          },
          body: sseBody,
        });
        return;
      }

      // Test Connection endpoint
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: {
          'access-control-allow-origin': '*',
        },
        body: JSON.stringify({
          candidates: [{ content: { parts: [{ text: 'OK' }] } }],
        }),
      });
    });

    // 1. Open /assistant in AR RTL Dark and run Axe WCAG 2.2 AA
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/assistant?autostart=1');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: '404 Found AI', exact: true })).toBeVisible();

    const axeArDark = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axeArDark.violations, 'Axe violations on /assistant (AR Dark)').toEqual([]);

    // 2. Switch to Providers & Key Vault tab, test Axe there too
    await page.getByTestId('assistant-tab-providers').click();
    await expect(page.getByTestId('provider-settings-panel')).toBeVisible();

    const axeProvidersArDark = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axeProvidersArDark.violations, 'Axe violations on Providers tab (AR Dark)').toEqual([]);

    // 3. Switch to EN LTR Light and verify zero Axe violations
    await page.getByRole('button', { name: 'Switch to English (LTR)' }).click();
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('html')).toHaveClass(/light/);

    const axeProvidersEnLight = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axeProvidersEnLight.violations, 'Axe violations on Providers tab (EN Light)').toEqual([]);

    // 4. Enter Session-Only API key & Test Connection
    await page.getByTestId('provider-api-key-input').fill(TEST_API_KEY);
    await page.getByTestId('test-connection-btn').click();
    await expect(page.getByTestId('connection-test-result')).toContainText(/Connected|Gemini/i);
    await expect(page.getByTestId('active-key-status')).toBeVisible();

    // Verify key was sent in x-goog-api-key header and NEVER in URL query string
    expect(capturedGeminiHeaderKey).toBe(TEST_API_KEY);
    expect(capturedGeminiUrl).not.toContain(TEST_API_KEY);
    expect(capturedGeminiUrl).not.toContain('key=');

    // 5. Switch to Chat Workspace and stream a real response
    await page.getByTestId('assistant-tab-chat').click();
    await page.getByTestId('assistant-chat-input').fill('Explain pwd and relative paths in Linux');
    await page.getByTestId('assistant-send-btn').click();

    await expect(page.getByTestId('chat-message-assistant').first()).toContainText(
      'Absolute vs Relative Paths'
    );
    await expect(page.getByTestId('chat-message-assistant').first()).toContainText('pwd && ls -la');

    // 6. Verify ZERO API keys leaked to /api/v1/* or localStorage LearnerState
    const leakedToBackend = backendRequests.filter(
      (entry) => entry.includes(TEST_API_KEY) || entry.includes('Explain pwd')
    );
    expect(leakedToBackend).toEqual([]);

    const storageDump = await page.evaluate(() => {
      const out: Record<string, string> = {};
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k) out[k] = window.localStorage.getItem(k) ?? '';
      }
      return out;
    });
    for (const [k, v] of Object.entries(storageDump)) {
      expect(v, `Plaintext API key leaked into localStorage["${k}"]`).not.toContain(TEST_API_KEY);
    }

    // 7. Reload page: Session-Only key MUST be wiped from RAM
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(page.getByTestId('assistant-missing-key-banner')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('verifies optional AES-GCM encrypted local vault lifecycle (encrypt, no plaintext, reload lock, wrong passphrase rejection, unlock, wipe)', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    await page.goto('/assistant?autostart=1');
    await page.getByRole('button', { name: 'Switch to English (LTR)' }).click();
    await page.getByTestId('assistant-tab-providers').click();

    // Enter key + remember on device + encrypt with strong passphrase
    await page.getByTestId('provider-api-key-input').fill(TEST_API_KEY);
    await page.getByTestId('remember-device-checkbox').check();
    await page.getByTestId('vault-save-passphrase-input').fill('StrongVaultPass!2026');
    await page.getByTestId('save-encrypted-vault-btn').click();
    await expect(page.getByTestId('vault-feedback')).toContainText(/AES-GCM/i);

    // Inspect localStorage['404found_ai_vault_v1']: exists, encrypted, contains ZERO plaintext key or passphrase
    const vaultRaw = await page.evaluate(() => window.localStorage.getItem('404found_ai_vault_v1'));
    expect(vaultRaw).not.toBeNull();
    expect(vaultRaw).not.toContain(TEST_API_KEY);
    expect(vaultRaw).not.toContain('StrongVaultPass!2026');
    expect(vaultRaw).toContain('"kdf":"PBKDF2-SHA256"');
    expect(vaultRaw).toContain('"cipher":"AES-GCM-256"');

    // Reload -> vault should be locked and show unlock form
    await page.reload();
    await page.getByTestId('assistant-tab-providers').click();
    await expect(page.getByTestId('vault-unlock-form')).toBeVisible();

    // Wrong passphrase rejected cleanly
    await page.getByTestId('vault-unlock-input').fill('WrongPassphrase123');
    await page.getByTestId('vault-unlock-btn').click();
    await expect(page.getByTestId('vault-feedback')).toContainText(/Incorrect passphrase/i);

    // Correct passphrase unlocks and restores session key
    await page.getByTestId('vault-unlock-input').fill('StrongVaultPass!2026');
    await page.getByTestId('vault-unlock-btn').click();
    await expect(page.getByTestId('active-key-status')).toBeVisible();

    // Wipe All Keys removes encrypted vault completely
    await page.getByTestId('wipe-all-keys-btn').click();
    const vaultAfterWipe = await page.evaluate(() =>
      window.localStorage.getItem('404found_ai_vault_v1')
    );
    expect(vaultAfterWipe).toBeNull();
    expect(errors).toEqual([]);
  });

  test('verifies contextual 404 Found AI drawer from LessonPlayerPage attaches AIB-100 context and activates Quiz Spoiler Lock on quiz block', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('/lesson/aib-100-linux-files-terminal?autostart=1');
    await page.getByRole('button', { name: 'Switch to English (LTR)' }).click();

    // Open contextual drawer from Step 1
    await page.getByTestId('lesson-ask-ai-btn').click();
    await expect(page.getByTestId('assistant-drawer')).toBeVisible();
    await expect(page.getByTestId('assistant-context-course')).toContainText('AIB-100');
    await expect(page.getByTestId('assistant-spoiler-lock-badge')).toHaveCount(0);

    // Close via Escape
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('assistant-drawer')).toHaveCount(0);

    // Jump to Quiz Checkpoint (step 10) -> Ask 404 Found AI -> Spoiler Lock active!
    await page.getByRole('button', { name: /10\. Lesson Checkpoint/i }).click();
    await page.getByTestId('lesson-ask-ai-btn').click();
    await expect(page.getByTestId('assistant-drawer')).toBeVisible();
    await expect(page.getByTestId('assistant-spoiler-lock-badge')).toBeVisible();
  });
});
