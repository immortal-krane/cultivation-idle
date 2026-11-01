import { defineConfig, devices } from '@playwright/test';
import { checkoutPort, ownsServer } from './scripts/e2e-port.mjs';

const PORT = checkoutPort(4174);

// Store screenshots. Kept apart from playwright.config.ts on purpose: `npm run a11y` must stay
// exactly the accessibility suite, and this one is slow, writes files, and proves nothing.
//
// It serves dist-itch, so the pictures are of the build itch.io will actually run rather than of
// a build nobody plays.
export default defineConfig({
  testDir: './e2e-shots',
  timeout: 120_000,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off', ...devices['Desktop Chrome'] },
  webServer: {
    command: `node scripts/e2e-serve.mjs ${PORT} "npx vite preview --outDir dist-itch --port ${PORT} --strictPort"`,
    port: PORT,
    reuseExistingServer: ownsServer(PORT),
    timeout: 120_000,
  },
});
