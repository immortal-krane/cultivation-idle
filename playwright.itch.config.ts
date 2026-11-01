import { defineConfig, devices } from '@playwright/test';
import { ITCH_PORT, ownsServer } from './scripts/e2e-port.mjs';

// itch.io serves an HTML5 game from a numbered subdirectory on html-classic.itch.zone, inside an
// iframe on the project page. Both of those break a build that assumes it is at the root of a
// domain, and both fail the same way: a black rectangle that looks fine locally.
//
// This serves the real itch bundle from a nested path and loads it in a real iframe.
export default defineConfig({
  testDir: './e2e-itch',
  timeout: 90_000,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${ITCH_PORT}`, trace: 'off' },
  // Tall enough to show the whole 1280x800 frame (scripts/nest-itch.mjs), as itch shows it: the
  // story's painted scene keeps its buttons at the frame's foot, below a 720-high window.
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } }],
  webServer: {
    command: `node scripts/e2e-serve.mjs ${ITCH_PORT} "npx vite preview --outDir dist-itch-nest --port ${ITCH_PORT} --strictPort --host"`,
    port: ITCH_PORT,
    reuseExistingServer: !process.env.CI && ownsServer(ITCH_PORT),
    timeout: 120_000,
  },
});
