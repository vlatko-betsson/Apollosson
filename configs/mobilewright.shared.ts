import { loadEnvFile } from 'node:process';
import type { MobilewrightConfig } from 'mobilewright';

// Variables from .env (API urls, players, BrowserStack). Already exported variables win.
try {
  loadEnvFile('.env');
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
}

export const mobilewrightSharedConfig = {
  testDir: '../tests',
  timeout: 300_000,
  retries: 0,
  use: { actionTimeout: 10_000 },
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  // The login spec handles app restart and cleanup.
  autoAppLaunch: false,
} satisfies MobilewrightConfig;
