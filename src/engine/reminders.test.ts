import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { keyBytes } from '../platform/push';
import { Game } from './game';
import { upgradeRaw } from './save';
import { queuePaused } from './systems/activityQueue';
import { foreseeReminders, REMINDER_HORIZON_SEC } from './systems/reminders';

// Roadmap stage 44, release 4: reminders when the game is closed (supabase/migrations/022_push_reminders.sql).

const midGame = () => {
  const g = new Game(upgradeRaw(JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'))), 'test');
  g.save = () => {};
  return g;
};

describe('reminders the game foresees', () => {
  it('says when a running queue of timed jobs will be done', () => {
    const g = midGame();
    g.state.activityQueue = [];
    expect(g.queueTimed('meditate', 2)).toBe(true);
    g.runQueue();
    expect(g.queueRunning()).toBe(true);
    const now = 1_800_000_000_000;
    const queue = foreseeReminders(g, now).find((r) => r.kind === 'queue')!;
    expect(queue).toBeDefined();
    expect(queue.at - now).toBe(2 * 3600 * 1000);
  });

  it('foresees no queue that is not running', () => {
    const g = midGame();
    g.state.activityQueue = [];
    g.queueTimed('meditate', 2); // A first job queued while resting starts at once (2026-12-07)…
    g.meditate(); // …so pause it, as the player would.
    expect(queuePaused(g.state)).toBe(true);
    expect(foreseeReminders(g, 1_800_000_000_000).some((r) => r.kind === 'queue')).toBe(false);
  });

  it('foresees nothing past the day the game catches up, and nothing sooner than a minute', () => {
    const g = midGame();
    const now = 1_800_000_000_000;
    for (const r of foreseeReminders(g, now)) {
      expect(r.at - now).toBeGreaterThanOrEqual(60_000);
      expect(r.at - now).toBeLessThanOrEqual(REMINDER_HORIZON_SEC * 1000);
      expect(r.title.length).toBeLessThanOrEqual(80);
      expect(r.body.length).toBeLessThanOrEqual(200);
    }
  });
});

describe('the push key', () => {
  it('turns a base64url key into its bytes', () => {
    expect([...keyBytes('AQID_-8')]).toEqual([1, 2, 3, 255, 239]);
  });
});
