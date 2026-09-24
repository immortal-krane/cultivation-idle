import { defineConfig, devices } from '@playwright/test';

// Accessibility tests run against a production build with cloud accounts switched off (.env.a11y),
// so the suite can reach the game itself instead of stopping at the sign-in screen.
// It builds to dist-a11y, never dist: that build has no Supabase keys, and deploying it by
// mistake would silently take cloud saves away from every player.
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command:
      'npx vite build --mode a11y --outDir dist-a11y --emptyOutDir && npx vite preview --outDir dist-a11y --port 4173 --strictPort',
    port: 4173,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
