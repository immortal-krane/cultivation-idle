import { afterEach, describe, expect, it, vi } from 'vitest';
import { reloadToNewest } from './reloadToNewest';

// InvisibleOP (2026-12-04): "Reload now" on a PC kept the old version, which could not open the save
// the phone had written. A new version waits until every tab closes; a plain reload never let it in.

function setUp(waiting: { postMessage: ReturnType<typeof vi.fn> } | null) {
  const reload = vi.fn();
  const listeners: Record<string, () => void> = {};
  const reg = { update: vi.fn(async () => undefined), waiting, installing: null };
  vi.stubGlobal('window', { location: { reload }, setTimeout: vi.fn(), clearTimeout: vi.fn() });
  vi.stubGlobal('navigator', {
    serviceWorker: {
      getRegistration: async () => reg,
      addEventListener: (type: string, fn: () => void) => (listeners[type] = fn),
    },
  });
  return { reload, reg, listeners };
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
