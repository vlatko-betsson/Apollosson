import { defineConfig } from '@playwright/test';
import './mobilewright.shared.ts'; // loads .env

// Runs scripts/register.spec.ts with the Playwright runner: no device, no app.
export default defineConfig({
  testDir: '../scripts',
  testMatch: 'register.spec.ts',
  reporter: 'list',
  workers: 1,
  timeout: 120_000,
});
