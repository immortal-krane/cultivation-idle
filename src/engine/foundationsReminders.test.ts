import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { Game } from './game';
import { upgradeRaw } from './save';
import { nextDailyReset, runningJobEnd, slotCapacityText } from './systems/foundationsReminders';
import { foreseeReminders } from './systems/reminders';

// The Foundations audit, 8 Dec 2026: a reminder chosen beside the job under way, the daily reset on
// the player's clock, and the cultivator slots in words.

const midGame = () => {
  const g = new Game(upgradeRaw(JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'))), 'test');
  g.save = () => {};
  return g;
};

describe('foundations reminders', () => {
  it('a reminder asked beside a job is timed to that job, and dropped once another runs', () => {
    const g = midGame();
    g.state.activityQueue = [];
    g.state.remindMe = [];
    expect(g.queueTimed('meditate', 2)).toBe(true);
    expect(g.queueTimed('meditate', 3)).toBe(true);
    g.runQueue();
    const now = 1_800_000_000_000;
    const end = runningJobEnd(g, now)!;
    expect(end).not.toBeNull();
    expect(end.at - now).toBe(2 * 3600 * 1000);
    expect(end.title).toMatch(/has ended$/);
    g.toggleRemindMe(end.key, end.title, end.at);
    // The job has run an hour since it was asked for: timed again to what is left, not the old guess.
    (g.state.activityQueue[0] as { spent: number }).spent = 3600;
    const later = foreseeReminders(g, now).find((r) => r.title === end.title)!;
    expect(later.at - now).toBe(3600 * 1000);
    expect(later.body).toBe('Come and choose what it does next.');
    // A different job under way: the reminder was for the first, so no push comes.
    g.state.activityQueue[0] = { kind: 'timed', activity: 'temper', sec: 7200, spent: 0 };
    expect(foreseeReminders(g, now).some((r) => r.title === end.title)).toBe(false);
  });

  it('the day turns at midnight on this device', () => {
    const now = new Date(2026, 11, 10, 20, 48, 0).getTime();
    const at = new Date(nextDailyReset(now));
    expect([at.getHours(), at.getMinutes(), at.getDate()]).toEqual([0, 0, 11]);
    expect(nextDailyReset(now) - now).toBe((3 * 60 + 12) * 60 * 1000);
  });

  it('says the slots used and what a supporter gets', () => {
    expect(slotCapacityText(6, 6, 8, false)).toEqual({ line: 'Cultivator slots: 6 of 6 used. Supporters get 8.', full: true });
    expect(slotCapacityText(3, 8, 8, true)).toEqual({ line: 'Cultivator slots: 3 of 8 used.', full: false });
  });
});
