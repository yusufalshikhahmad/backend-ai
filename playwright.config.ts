import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const LOCAL_HEADLESS_SHELL =
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';

const useLocalExecutable = fs.existsSync(LOCAL_HEADLESS_SHELL);

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions: useLocalExecutable
      ? {
          executablePath: LOCAL_HEADLESS_SHELL,
          headless: true,
        }
      : {
          headless: true,
        },
  },
  webServer: {
    command: 'npx tsx server.ts',
    url: 'http://127.0.0.1:3000/api/v1/health',
    env: {
      NODE_ENV: 'production',
      PORT: '3000',
    },
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
