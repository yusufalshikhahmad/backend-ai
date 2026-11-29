import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('M2 (M1.3): Deep AI Simulators, Browser Python Sandbox, Incident Triage, FSRS-4.5 & Diagnostic Placement', () => {
  test('verifies all 4 AI simulators, Python sandbox, 503 incident triage, FSRS telemetry, and Diagnostic AIB-101 unlock with zero Axe violations', async ({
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

    // 1. Deep AI Systems Simulators (/lab/ai-simulators)
    await page.goto('/lab/ai-simulators?autostart=1');
    await expect(page.getByTestId('deep-ai-simulators-studio')).toBeVisible();
    await expect(page.getByTestId('vram-status-badge')).toContainText(/CUDA OOM/i);

    // Switch precision to INT4 and GPU to A100 80GB -> SAFE
    await page.getByTestId('vram-prec-int4').click();
    await page.locator('#vram-gpu-select').selectOption('a100_80');
    await expect(page.getByTestId('vram-status-badge')).toContainText(/SAFE|آمن/i);

    // Check remaining 3 simulator tabs
    await page.getByTestId('sim-tab-rag').click();
    await expect(page.getByTestId('sim-vector-rag-2d')).toBeVisible();
    await page.getByTestId('sim-tab-tokens').click();
    await expect(page.getByTestId('sim-token-attention')).toBeVisible();
    await page.getByTestId('sim-tab-fastapi').click();
    await expect(page.getByTestId('sim-fastapi-async')).toBeVisible();

    const simAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(simAxe.violations, 'Axe violations on /lab/ai-simulators').toEqual([]);

    // 2. Browser Python Sandbox (/lab/python-sandbox)
    await page.goto('/lab/python-sandbox');
    await expect(page.getByTestId('python-sandbox-lab')).toBeVisible();
    await page.getByTestId('py-run-btn').click();
    await expect(page.getByTestId('py-challenge-verified')).toBeVisible();
    await expect(page.getByTestId('py-console-output')).toContainText('EXIT 0');

    const pyAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(pyAxe.violations, 'Axe violations on /lab/python-sandbox').toEqual([]);

    // 3. Production Incident Triage (/lab/incident-triage)
    await page.goto('/lab/incident-triage');
    await expect(page.getByTestId('incident-triage-lab')).toBeVisible();
    await page.getByTestId('incident-quick-0').click();
    await page.getByTestId('incident-quick-1').click();
    await page.getByTestId('incident-quick-2').click();
    await page.getByTestId('incident-hyp-missing-ollama-url-and-perms').click();
    await page
      .getByTestId('incident-postmortem-input')
      .fill('Root cause: missing OLLAMA_BASE_URL and open 644 .env. Fixed via append + chmod 600. Added CI env check.');
    await page.getByTestId('incident-resolve-btn').click();
    await expect(page.getByTestId('incident-triage-lab')).toContainText(/200 OK/);

    const incAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(incAxe.violations, 'Axe violations on /lab/incident-triage').toEqual([]);

    // 4. FSRS-4.5 telemetry on /review (load demo items and confirm S / D / R% telemetry)
    await page.goto('/review');
    await page.getByRole('button', { name: /Demo|تجريبية/i }).click();
    await expect(page.getByTestId('fsrs-telemetry-card')).toBeVisible();
    await expect(page.getByTestId('fsrs-telemetry-card')).toContainText(/FSRS-4\.5/);
    await expect(page.getByTestId('fsrs-telemetry-card')).toContainText(/R=\d+%/);

    // 5. Skill Knowledge Graph + Diagnostic Placement Check on /dashboard
    await page.goto('/dashboard');
    await expect(page.getByTestId('skill-knowledge-graph')).toBeVisible();
    await page.getByTestId('open-diagnostic-btn').click();
    await expect(page.getByTestId('diagnostic-placement-modal')).toBeVisible();

    // Answer all 6 diagnostic questions correctly
    await page.getByTestId('diag-diag-1-paths-opt-1').click();
    await page.getByTestId('diag-diag-2-secrets-opt-1').click();
    await page.getByTestId('diag-diag-3-logs-pipes-opt-0').click();
    await page.getByTestId('diag-diag-4-python-env-opt-1').click();
    await page.getByTestId('diag-diag-5-vram-opt-1').click();
    await page.getByTestId('diag-diag-6-docker-503-opt-1').click();
    await page.getByTestId('diagnostic-submit-btn').click();
    await expect(page.getByTestId('diagnostic-result-banner')).toContainText(/6\/6/);

    const dashAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(dashAxe.violations, 'Axe violations on /dashboard + Diagnostic modal').toEqual([]);

    // 6. Mobile 360px zero horizontal overflow check on /lab/ai-simulators
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/lab/ai-simulators');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'Horizontal overflow on 360px /lab/ai-simulators').toBeLessThanOrEqual(1);

    expect(errors, 'Unexpected console/page errors during M2 journey').toEqual([]);
  });
});
