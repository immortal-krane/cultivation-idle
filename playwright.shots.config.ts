import { defineConfig, devices } from '@playwright/test';

// Store screenshots. Kept apart from playwright.config.ts on purpose: `npm run a11y` must stay
// exactly the accessibility suite, and this one is slow, writes files, and proves nothing.
//
// It serves dist-itch, so the pictures are of the build itch.io will actually run rather than of
// a build nobody plays.
export default defineConfig({
  testDir: './e2e-shots',
  timeout: 120_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4174', trace: 'off', ...devices['Desktop Chrome'] },
  webServer: {
    command: 'npx vite preview --outDir dist-itch --port 4174 --strictPort',
    port: 4174,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
