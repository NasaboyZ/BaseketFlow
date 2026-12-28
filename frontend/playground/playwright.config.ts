import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: process.env['PLAYGROUND_URL'] ?? 'http://localhost:4200',
    channel: process.env['BROWSER_CHANNEL'] || undefined,
    trace: 'on'
  }
});
