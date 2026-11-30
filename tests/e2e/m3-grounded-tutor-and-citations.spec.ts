import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const TEST_API_KEY = 'AIzaSyTestM3GroundedKey123456789012';

test.describe('M3 — Grounded Curriculum Citations, Out-of-Scope Honesty & Contextual Lab/Project/Review Triggers', () => {
  test('injects <curriculum_source> & <student_message> framing, renders clickable Academy citations, and labels out-of-scope answers honestly', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    const capturedBodies: string[] = [];
    await page.route('https://generativelanguage.googleapis.com/**', async (route) => {
      const req = route.request();
      capturedBodies.push(req.postData() ?? '');
      const sseBody = [
        `data: ${JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: 'Anchored paths keep containerized model loaders reliable across environments.',
                  },
                ],
              },
            },
          ],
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

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/assistant?autostart=1');
    await page.getByRole('button', { name: 'Switch to English (LTR)' }).click();

    // Configure RAM session key
    await page.getByTestId('assistant-tab-providers').click();
    await page.getByTestId('provider-api-key-input').fill(TEST_API_KEY);
    await page.getByTestId('save-session-key-btn').click();
    await page.getByTestId('assistant-tab-chat').click();

    // 1. Send curriculum-grounded query -> verify <curriculum_source> + <student_message> sent & citation chips shown
    await page.getByTestId('assistant-chat-input').fill('How does chmod 600 protect .env secrets in Linux?');
    await page.getByTestId('assistant-send-btn').click();

    await expect(page.getByTestId('chat-citations-list').first()).toBeVisible();
    expect(capturedBodies[0]).toContain('<curriculum_source id=');
    expect(capturedBodies[0]).toContain('<student_message>');

    // 2. Send out-of-scope query -> verify honest General Engineering Knowledge label (no fake curriculum citations)
    await page.getByTestId('assistant-chat-input').fill('Write a sourdough rye bakery fermentation timetable.');
    await page.getByTestId('assistant-send-btn').click();

    await expect(page.getByTestId('chat-general-knowledge-label').first()).toBeVisible();
    expect(capturedBodies[1]).toContain('Retrieved Academy Curriculum Sources: NONE');

    // 3. Click first citation chip -> navigates cleanly to the cited academy route!
    await page.getByTestId('chat-citations-list').first().locator('button').first().click();
    await expect(page).toHaveURL(/\/(lesson|course|projects)\//);

    expect(errors).toEqual([]);
  });

  test('verifies contextual 404 Found AI triggers across LabPage, ProjectsPage, and ReviewPage (with automatic Spoiler Lock) + WCAG 2.2 AA', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    // LabPage contextual trigger
    await page.goto('/lab/linux-aib100?autostart=1');
    await page.getByTestId('lab-ask-ai-btn').click();
    await expect(page.getByTestId('assistant-drawer')).toBeVisible();
    await page.keyboard.press('Escape');

    // ProjectsPage contextual trigger
    await page.goto('/projects/linux-ai-service-scaffold');
    await page.getByTestId('project-ask-ai-btn').click();
    await expect(page.getByTestId('assistant-drawer')).toBeVisible();
    await expect(page.getByTestId('assistant-context-course')).toContainText('AIB-100');
    await page.keyboard.press('Escape');

    // ReviewPage contextual trigger -> MUST enforce Quiz Spoiler Lock!
    await page.goto('/review');
    await page.getByTestId('review-ask-ai-btn').click();
    await expect(page.getByTestId('assistant-drawer')).toBeVisible();
    await expect(page.getByTestId('assistant-spoiler-lock-badge')).toBeVisible();

    const axeReviewDrawer = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(axeReviewDrawer.violations, 'Axe violations on ReviewPage + 404 Found AI drawer').toEqual([]);
    expect(errors).toEqual([]);
  });
});
