import { test, expect } from '@playwright/test';

test.describe('Full Student Journey & State Integrity', () => {
  test('completes core interactive flow, preserves state on reload, validates author drafts, and cleanly deletes local data', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    // 1. Start on Home (skip first-visit OS onboarding via ?autostart=1), switch to English, navigate to Curriculum -> AIB-100 -> Lesson 1
    await page.goto('/?autostart=1');
    await page.getByRole('button', { name: 'Switch to English (LTR)' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.getByRole('button', { name: /Curriculum/i }).first().click();
    await expect(page).toHaveURL(/\/learn$/);

    await page.getByRole('button', { name: /AIB-100/i }).first().click();
    await expect(page).toHaveURL(/\/course\/linux-environment$/);

    await page.getByRole('button', { name: /Open Lesson/i }).first().click();
    await expect(page).toHaveURL(/\/lesson\/aib-100-linux-files-terminal$/);

    // 2. Step 1 (non-interactive) -> Next Step marks step 1 complete; going Previous from Step 2 (non-interactive) does NOT mark step 2 complete
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.getByText('Step 2 of')).toBeVisible();
    await page.getByRole('button', { name: 'Previous' }).click();
    await expect(page.getByText('Step 1 of')).toBeVisible();

    const completedAfterBack = await page.evaluate(() => {
      const raw = window.localStorage.getItem('ai_eng_academy_state_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return parsed.completedBlockIds?.['aib-100-linux-files-terminal'] ?? [];
    });
    expect(completedAfterBack).toEqual(['l1-why']);

    // 3. Jump to Interactive Visualization (step 4) and interact
    await page.getByRole('button', { name: /4\. Interactive Filesystem/i }).click();
    await page.getByRole('button', { name: 'cd services/rag-api' }).click();
    await page.getByRole('button', { name: 'cd ../configs' }).click();
    await page.getByRole('button', { name: /ls \(toggle -la\)/i }).click();
    await expect(page.getByText('Simulation explored')).toBeVisible();

    // 4. Jump to Prediction block (step 6): test misconception hint on wrong choice, then verify correct prediction
    await page.getByRole('button', { name: /6\. Predict the Output/i }).click();
    await page.getByRole('radio', { name: '/home/engineer/ai-backend/services/rag-api' }).click();
    await page.getByRole('button', { name: 'Check Prediction' }).click();
    await expect(page.getByText(/Misconception hint:/i)).toBeVisible();
    await page.getByRole('radio', { name: '/home/engineer/ai-backend/services', exact: true }).click();
    await page.getByRole('button', { name: 'Check Prediction' }).click();
    await expect(page.getByText(/Spot on!/i)).toBeVisible();

    // 5. Jump to Terminal Simulator (step 7): test 3-tier progressive hints + run real command sequence
    await page.getByRole('button', { name: /7\. Guided Lab/i }).click();
    await page.getByRole('button', { name: 'Hint (0/3)' }).click();
    await page.getByRole('button', { name: 'Hint (1/3)' }).click();
    await page.getByRole('button', { name: 'Hint (2/3)' }).click();

    const termInput = page.getByLabel('Enter simulated Linux command');
    await termInput.fill('ls -la');
    await termInput.press('Enter');
    await termInput.fill('mkdir -p services/agent-worker');
    await termInput.press('Enter');
    await termInput.fill('touch services/agent-worker/README.md');
    await termInput.press('Enter');
    await expect(page.getByText('Verified', { exact: true })).toBeVisible();

    // 6. Jump to Quiz Checkpoint (step 10): use 1 hint then answer correctly -> Mastery shows +1 hint-assisted (not 'mastered')
    await page.getByRole('button', { name: /10\. Lesson Checkpoint/i }).click();
    const quizBox = page.locator('article');
    await quizBox.getByRole('button', { name: 'Hint (0/3)' }).click();
    await quizBox.getByRole('checkbox').nth(0).click();
    await quizBox.getByRole('checkbox').nth(1).click();
    await quizBox.getByRole('checkbox').nth(2).click();
    await quizBox.getByRole('button', { name: 'Submit Answer' }).click();
    await expect(quizBox.getByText('Accurate engineering answer!')).toBeVisible();

    // Verify Mastery Breakdown details show Hint-Assisted count
    await page.getByRole('button', { name: /Practiced|Studied|Opened|Completed|Mastered/i }).first().click();
    await expect(page.getByText(/Independent Recall \(0 Hints\)/i)).toBeVisible();
    await expect(page.getByText(/\+1 hint-assisted/i)).toBeVisible();

    // 7. Jump to Reflection (step 12) and save
    await page.getByRole('button', { name: /12\. Engineering Reflection/i }).click();
    await page.getByPlaceholder(/Write your engineering reflection/i).fill('Verifying pwd and anchoring paths on APP_ROOT stops broken model weight lookups in Docker.');
    await page.getByRole('button', { name: 'Save Reflection Locally' }).click();
    await expect(page.getByText('Saved locally')).toBeVisible();

    // 8. Visit Project workspace, enter incomplete draft, verify submittedAt stays cleared
    await page.goto('/projects/linux-ai-service-scaffold');
    await page.getByRole('checkbox').first().click();
    await page.getByLabel(/Repository or artifact URL/i).fill('https://github.com/student/aib100-service');
    await page.getByLabel(/Runbook summary/i).fill('Scaffolded workspace and verified chmod 600 on .env.');
    await page.getByRole('button', { name: /Save Draft Locally/i }).click();
    await expect(page.getByRole('status')).toContainText(/Draft saved locally/i);

    const projectSubmitted = await page.evaluate(() => {
      const raw = window.localStorage.getItem('ai_eng_academy_state_v1');
      if (!raw) return 'missing';
      const parsed = JSON.parse(raw);
      return parsed.projects?.['linux-ai-service-scaffold']?.submittedAt ?? null;
    });
    expect(projectSubmitted).toBeNull();

    // 9. Reload page and verify state survived
    await page.reload();
    await expect(page.getByLabel(/Repository or artifact URL/i)).toHaveValue('https://github.com/student/aib100-service');

    // 10. Visit Dashboard & Review
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: /Welcome to Your Engineering Journey/i })).toBeVisible();

    await page.goto('/review');
    await page.getByRole('button', { name: 'Schedule Settings' }).click();
    await expect(page.getByLabel(/Clean base \(days\)/i)).toBeVisible();
    await page.getByRole('tab', { name: /Sample Bank/i }).click();
    await expect(page.locator('h3').first()).toBeVisible();

    // 11. Author Studio: verify isolation banner, broken JSON line/col error, and valid live preview
    await page.goto('/author');
    await expect(page.getByText(/Local browser preview only/i)).toBeVisible();
    await page.getByRole('tab', { name: /JSON Draft Preview/i }).click();
    const editor = page.getByLabel(/Draft lesson JSON editor/i);
    await editor.fill('{ "broken": true, ');
    await expect(page.getByRole('alert')).toBeVisible();
    await page.getByRole('button', { name: 'Reset Sample' }).click();
    await expect(page.getByText(/Draft valid against Schema v2/i)).toBeVisible();
    await page.getByRole('button', { name: 'Next Block' }).click();
    await expect(page.getByText(/Line 1 explanation:/i)).toBeVisible();

    // 12. Profile & Full Delete Local Data verification
    await page.goto('/profile');
    await expect(page.getByText(/Local Privacy & Storage Disclosure/i)).toBeVisible();
    await page.getByRole('button', { name: 'Delete All Local Data & Preferences' }).click();
    await page.getByRole('button', { name: 'Confirm Full Delete' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    const keysRemaining = await page.evaluate(() => ({
      state: window.localStorage.getItem('ai_eng_academy_state_v1'),
      lang: window.localStorage.getItem('ai_eng_lang'),
      theme: window.localStorage.getItem('ai_eng_theme'),
      motion: window.localStorage.getItem('ai_eng_reduced_motion'),
      osTrack: window.localStorage.getItem('ai_eng_os_track'),
    }));
    expect(keysRemaining).toEqual({
      state: null,
      lang: null,
      theme: null,
      motion: null,
      osTrack: null,
    });

    // 13. 404 route and Back/Forward history safety
    await page.goto('/lesson/non-existent-lesson-slug?autostart=1');
    await expect(page.getByRole('heading', { name: /الدرس المطلوب غير موجود|Lesson Not Found/i })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/profile$/);

    expect(errors).toEqual([]);
  });
});
