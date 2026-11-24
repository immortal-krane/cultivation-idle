import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Finding 24: opening the game or returning to it clears an old schedule, reading the sign-in first.

const calls: string[] = [];
let cleanup: (() => void) | undefined;
const settings = { reminders: true, reminderKinds: {} as Record<string, boolean> };
const account: { account: unknown } = { account: { id: 'u' } };

vi.mock('react', () => ({
  useEffect: (fn: () => (() => void) | void) => {
    cleanup = fn() ?? undefined;
  },
}));
vi.mock('./useGame', () => ({ useGame: () => ({}) }));
vi.mock('../platform/session', () => ({ session: account }));
vi.mock('../platform/settings', () => ({ getSettings: () => settings }));
vi.mock('../engine/systems/reminders', () => ({ foreseeReminders: () => [{ kind: 'opening', at: 1, title: 't', body: '' }] }));
vi.mock('../platform/push', () => ({
  pushAvailable: () => true,
  primeReminders: vi.fn(async () => {
    calls.push('prime');
  }),
  sendSchedule: vi.fn(async (items: unknown[]) => {
    calls.push(items.length ? 'send-items' : 'clear');
    return true;
  }),
  syncReminderKinds: vi.fn(async () => {
    calls.push('sync');
    return true;
  }),
}));

let listeners: Record<string, () => void>;
let visibility: 'visible' | 'hidden';
const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  calls.length = 0;
  settings.reminders = true;
  account.account = { id: 'u' };
  visibility = 'visible';
  listeners = {};
  vi.stubGlobal('document', {
    get visibilityState() {
      return visibility;
    },
    addEventListener: (n: string, f: () => void) => (listeners[n] = f),
    removeEventListener: () => {},
  });
});
afterEach(() => {
  cleanup?.();
  vi.unstubAllGlobals();
});

describe('useReminderSchedule', () => {
  it('on a fresh visible mount reads the sign-in, clears the old schedule, then re-saves kinds', async () => {
    const { useReminderSchedule } = await import('./useReminderSchedule');
    useReminderSchedule();
    await flush();
    expect(calls).toEqual(['prime', 'clear', 'sync']);
  });

  it('returning to the game reads the sign-in before clearing (an expired token is refreshed first)', async () => {
    const { useReminderSchedule } = await import('./useReminderSchedule');
    useReminderSchedule();
    await flush();
    calls.length = 0;
    visibility = 'hidden';
    listeners.visibilitychange();
    expect(calls).toEqual(['send-items']);
    calls.length = 0;
    visibility = 'visible';
    listeners.visibilitychange();
    await flush();
    expect(calls).toEqual(['prime', 'clear']);
  });

  it('does not wipe the hand-over when the player leaves again while the sign-in is being read', async () => {
    const { useReminderSchedule } = await import('./useReminderSchedule');
    useReminderSchedule();
    await flush();
    calls.length = 0;
    visibility = 'visible';
    listeners.visibilitychange();
    visibility = 'hidden';
    await flush();
    expect(calls).toEqual(['prime']);
  });

  it('does nothing to the schedule when reminders are off', async () => {
    settings.reminders = false;
    const { useReminderSchedule } = await import('./useReminderSchedule');
    useReminderSchedule();
    await flush();
    expect(calls).toEqual(['prime']);
    listeners.visibilitychange();
    await flush();
    expect(calls.filter((c) => c === 'clear' || c === 'send-items')).toEqual([]);
  });
});
