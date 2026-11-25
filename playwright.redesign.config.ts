import { defineConfig } from '@playwright/test';

// The interface redesign's measuring stick (shell, Cultivation, Overview, Storage Ring): the same
// screens and the same five journeys, photographed and counted before and after a change.
//
//   REDESIGN_URL=http://localhost:5174 REDESIGN_PHASE=after npx playwright test --config playwright.redesign.config.ts
//
// It runs against a dev server already up in the offline mode (`.claude/launch.json`, game-offline),
// so it starts nothing itself. Pictures and the route table go to screenshots/redesign/<phase>/,
// which git ignores. Kept apart from playwright.config.ts: it proves nothing, it measures.
export default defineConfig({
  testDir: './e2e-redesign',
  timeout: 180_000,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: process.env.REDESIGN_URL ?? 'http://localhost:5174', trace: 'off' },
});
