import { defineConfig, devices } from '@playwright/test';

// itch.io serves an HTML5 game from a numbered subdirectory on html-classic.itch.zone, inside an
// iframe on the project page. Both of those break a build that assumes it is at the root of a
// domain, and both fail the same way: a black rectangle that looks fine locally.
//
// This serves the real itch bundle from a nested path and loads it in a real iframe.
export default defineConfig({
  testDir: './e2e-itch',
  timeout: 90_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4175', trace: 'off' },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npx vite preview --outDir dist-itch-nest --port 4175 --strictPort --host',
    port: 4175,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
