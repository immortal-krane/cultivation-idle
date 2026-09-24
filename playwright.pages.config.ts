import { defineConfig, devices } from '@playwright/test';

// The page walker. Separate from playwright.config.ts so `npm run a11y` stays exactly the
// accessibility suite, and separate from the screenshot config because this one asserts rather
// than photographs.
export default defineConfig({
  testDir: './e2e-pages',
  timeout: 180_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4183', trace: 'off', ...devices['Desktop Chrome'] },
  webServer: {
    command:
      'npx vite build --mode a11y --outDir dist-a11y --emptyOutDir && npx vite preview --outDir dist-a11y --port 4183 --strictPort',
    port: 4183,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
