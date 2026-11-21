import { defineConfig, devices } from '@playwright/test';
import { checkoutPort, ownsServer } from './scripts/e2e-port.mjs';

const PORT = checkoutPort(4184);

// The frame-time test (docs/3D-WORLD-PLAN.md, "The workflow"): a fixed walk through a region,
// timing every frame, on this machine's real graphics card. Not part of `npm run verify`: the
// browser tests there draw in software, which says nothing about how smooth the walk is, and the
// numbers only mean something on the owner's machine (an AMD 780M), run with little else open.
export default defineConfig({
  testDir: './e2e-frametime',
  timeout: 600_000,
  workers: 1,
  reporter: [['list']],
  use: {
    // FRAMETIME_URL points it at a running dev server instead, for a profile with readable names.
    baseURL: process.env.FRAMETIME_URL ?? `http://localhost:${PORT}`,
    trace: 'off',
    ...devices['Desktop Chrome'],
    viewport: { width: 1600, height: 900 },
    // A real window on the real card: headless Chrome falls back to software drawing.
    headless: false,
    launchOptions: { args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=d3d11', '--disable-frame-rate-limit'] },
  },
  webServer: process.env.FRAMETIME_URL ? undefined : {
    command: `node scripts/e2e-serve.mjs ${PORT} "npx vite build --mode a11y --outDir dist-a11y --emptyOutDir && npx vite preview --mode a11y --outDir dist-a11y --port ${PORT} --strictPort"`,
    port: PORT,
    reuseExistingServer: ownsServer(PORT),
    timeout: 300_000,
  },
});
