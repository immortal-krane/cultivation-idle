import { defineConfig, devices } from '@playwright/test';
import { checkoutPort, ownsServer } from './scripts/e2e-port.mjs';

const PORT = checkoutPort(4183);

// The page walker. Separate from playwright.config.ts so `npm run a11y` stays exactly the
// accessibility suite, and separate from the screenshot config because this one asserts rather
// than photographs.
export default defineConfig({
  testDir: './e2e-pages',
  timeout: 180_000,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off', ...devices['Desktop Chrome'] },
  webServer: {
    command: `node scripts/e2e-serve.mjs ${PORT} "npx vite build --mode a11y --outDir dist-a11y --emptyOutDir && npx vite preview --mode a11y --outDir dist-a11y --port ${PORT} --strictPort"`,
    port: PORT,
    reuseExistingServer: ownsServer(PORT),
    timeout: 180_000,
  },
});
