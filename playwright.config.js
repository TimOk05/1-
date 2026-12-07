import { defineConfig } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';
export default defineConfig({
  testDir: './tests',
  outputDir: path.join(os.tmpdir(), 'sadie-g-tattoos-qa', 'test-results'),
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4387/1-/', browserName: 'chromium', trace: 'retain-on-failure' },
  webServer: { command: 'node scripts/server.mjs', url: 'http://127.0.0.1:4387/1-/', reuseExistingServer: false, timeout: 15000 }
});
