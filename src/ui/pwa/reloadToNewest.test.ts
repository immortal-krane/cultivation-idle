import { afterEach, describe, expect, it, vi } from 'vitest';
import { reloadToNewest } from './reloadToNewest';

// InvisibleOP (2026-12-04): "Reload now" on a PC kept the old version, which could not open the save
// the phone had written. A new version waits until every tab closes; a plain reload never let it in.

function setUp(waiting: { postMessage: ReturnType<typeof vi.fn> } | null) {
  const reload = vi.fn();
  const listeners: Record<string, () => void> = {};
  const reg = { update: vi.fn(async () => undefined), waiting, installing: null };
  const timers: (() => void)[] = [];
  vi.stubGlobal('window', { location: { reload }, setTimeout: vi.fn((fn: () => void) => timers.push(fn)), clearTimeout: vi.fn() });
  const stored = new Map<string, string>();
  vi.stubGlobal('sessionStorage', { getItem: (k: string) => stored.get(k) ?? null, setItem: (k: string, v: string) => stored.set(k, v) });
  vi.stubGlobal('navigator', {
    serviceWorker: {
      getRegistration: async () => reg,
      addEventListener: (type: string, fn: () => void) => (listeners[type] = fn),
    },
  });
  return { reload, reg, listeners, timers };
}

afterEach(() => vi.unstubAllGlobals());

describe('reload to the newest version', () => {
  it('lets a waiting new version take over before reloading', async () => {
    const waiting = { postMessage: vi.fn() };
    const { reload, reg, listeners } = setUp(waiting);
    await reloadToNewest();
    expect(reg.update).toHaveBeenCalled();
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(reload).not.toHaveBeenCalled();
    listeners.controllerchange();
    expect(reload).toHaveBeenCalledOnce();
  });

  it('reloads at once when there is no newer version', async () => {
    const { reload, reg } = setUp(null);
    await reloadToNewest();
    expect(reg.update).toHaveBeenCalled();
    expect(reload).toHaveBeenCalledOnce();
  });
});

// Greenu (Firefox, 2026-12-06): the title screen reloaded itself about three seconds after every load,
// forever. The game took a version it was told of as waiting for a new one, asked it to take over on
// the menu, and when it never did (Firefox left it waiting) reloaded anyway, to the same thing again.
describe('a new version taking over by itself on the menu', () => {
  it('never reloads when there is no newer version', async () => {
    const { reload } = setUp(null);
    expect(await reloadToNewest({ auto: true })).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('never reloads when the new version does not take over', async () => {
    const waiting = { postMessage: vi.fn() };
    const { reload, timers } = setUp(waiting);
    expect(await reloadToNewest({ auto: true })).toBe(true);
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    timers.forEach((fn) => fn());
    expect(reload).not.toHaveBeenCalled();
  });

  it('tries once, not again on the page it reloads to', async () => {
    const waiting = { postMessage: vi.fn() };
    const { reload, listeners } = setUp(waiting);
    await reloadToNewest({ auto: true });
    listeners.controllerchange();
    expect(reload).toHaveBeenCalledOnce();
    // The next page load, still told a new version waits.
    expect(await reloadToNewest({ auto: true })).toBe(false);
    expect(waiting.postMessage).toHaveBeenCalledOnce();
  });
});
