import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('M1.1 + M1.2: First-Visit OS Onboarding, Windows PowerShell 7 Track, Command Translator & Dependency Graph', () => {
  test('first-visit learner selects Windows PowerShell 7, completes AIB-100 lab, uses Compare + Ctrl+K translator, preserves mastery on Linux switch, and views Curriculum Graph', async ({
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

    // 1. Fresh visit renders First-Visit OS Onboarding Canvas
    await page.goto('/');
    await expect(page.getByTestId('os-choice-linux')).toBeVisible();
    await expect(page.getByTestId('os-choice-windows')).toBeVisible();

    // Switch onboarding screen to English for deterministic assertions
    await page.getByRole('button', { name: 'Switch to English (LTR)' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    // WCAG 2.2 AA scan on Onboarding (EN LTR)
    const onboardingResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(onboardingResults.violations, 'Axe violations on OS Onboarding (EN LTR)').toEqual([]);

    // 2. Choose Windows PowerShell 7 + WSL2 Bridge and enter the Academy
    await page.getByTestId('os-choice-windows').click();
    await page.getByTestId('os-onboarding-continue').click();
    await expect(page.getByTestId('navbar-os-toggle')).toContainText('Windows');

    // 3. Open AIB-100 Lesson 1 and verify Windows PowerShell 7 adaptation + Two-Zone Workbench
    await page.goto('/lesson/aib-100-linux-files-terminal');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/PowerShell|Windows/i);

    // Jump to Guided Lab (step 7)
    await page.getByRole('button', { name: /7\./ }).click();
    await expect(page.getByTestId('workbench-split-layout')).toBeVisible();

    const terminal = page.getByTestId('simulated-terminal');
    await expect(terminal).toHaveAttribute('data-shell-mode', 'powershell');
    await expect(terminal).toContainText('PS C:\\Users\\engineer\\ai-backend>');

    // Complete Exercise 1 using Windows PowerShell 7 cmdlets
    const psInput = page.getByLabel('Enter simulated PowerShell command');
    await psInput.fill('Get-ChildItem -Force');
    await psInput.press('Enter');
    await psInput.fill('New-Item -ItemType Directory -Force services\\agent-worker');
    await psInput.press('Enter');
    await psInput.fill('New-Item services\\agent-worker\\README.md');
    await psInput.press('Enter');
    await expect(page.getByText('Verified', { exact: true })).toBeVisible();

    // WCAG 2.2 AA scan on Windows Lesson Workbench
    const workbenchResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(workbenchResults.violations, 'Axe violations on Windows Lesson Workbench').toEqual([]);

    // 4. Open Compare Linux <-> Windows modal and verify Lesson 1 contextualized command mapping table
    await page.getByTestId('compare-os-trigger').click();
    const compareDialog = page.getByRole('dialog');
    await expect(compareDialog).toBeVisible();
    await expect(compareDialog).toContainText('ls -la');
    await expect(compareDialog).toContainText('Get-ChildItem -Force');
    await page.keyboard.press('Escape');
    await expect(compareDialog).not.toBeVisible();

    // 5. Open Command Palette via Ctrl+K and test live Command Translator
    await page.keyboard.press('Control+k');
    const paletteInput = page.getByTestId('command-palette-input');
    await expect(paletteInput).toBeVisible();
    await paletteInput.fill('chmod');
    await expect(page.getByRole('dialog')).toContainText('icacls');
    await page.keyboard.press('Escape');
    await expect(paletteInput).not.toBeVisible();

    // 6. Switch OS Track to Linux inline and confirm 100% progress preservation + Bash shell switch
    await page.getByTestId('os-switch-linux').click();
    await expect(page.getByTestId('simulated-terminal')).toHaveAttribute('data-shell-mode', 'bash');
    await expect(page.getByText('Verified', { exact: true })).toBeVisible();

    // 7. Navigate to Curriculum Map and switch to Interactive Dependency Graph view
    await page.goto('/learn');
    await page.getByTestId('curriculum-view-graph').click();
    const depGraph = page.getByTestId('curriculum-dependency-graph');
    await expect(depGraph).toBeVisible();
    await expect(depGraph).toContainText('AIB-100');
    await expect(depGraph).toContainText('AIB-202');

    // WCAG 2.2 AA scan on Curriculum Dependency Graph
    const graphResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(graphResults.violations, 'Axe violations on Curriculum Dependency Graph').toEqual([]);

    expect(errors).toEqual([]);
  });
});
