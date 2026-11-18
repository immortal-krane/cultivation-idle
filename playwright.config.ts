import { defineConfig, devices } from '@playwright/test';
import { checkoutPort, ownsServer } from './scripts/e2e-port.mjs';

// Accessibility tests run against a production build with cloud accounts switched off (.env.a11y),
// so the suite can reach the game itself instead of stopping at the sign-in screen.
// It builds to dist-a11y, never dist: that build has no Supabase keys, and deploying it by
// mistake would silently take cloud saves away from every player.
/** The tests that walk the 3D world (e2e/walking.ts and the specs that open it). */
const WALKING = /(walk|explore|hunt|look|phone)\.spec\.ts$/;
/** 4173 in the main checkout, a port of its own in each worktree (scripts/e2e-port.mjs). */
const PORT = checkoutPort(4173);

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off' },
  // The walking tests draw the 3D world in software, and a handful at once starve each other: in
  // the full run seven to twelve of them timed out every time, and every one passed on its own. They
  // run in projects of their own, one at a time on each screen size, beside the rest at full speed.
  projects: [
    { name: 'desktop', testIgnore: WALKING, use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', testIgnore: WALKING, use: { ...devices['Pixel 7'] } },
    { name: 'desktop-walk', testMatch: WALKING, workers: 1, use: { ...devices['Desktop Chrome'] } },
    { name: 'phone-walk', testMatch: WALKING, workers: 1, use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `node scripts/e2e-serve.mjs ${PORT} "npx vite build --mode a11y --outDir dist-a11y --emptyOutDir && npx vite preview --mode a11y --outDir dist-a11y --port ${PORT} --strictPort"`,
    port: PORT,
    reuseExistingServer: !process.env.CI && ownsServer(PORT),
    timeout: 120_000,
  },
});
