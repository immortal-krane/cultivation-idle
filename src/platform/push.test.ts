import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Reminder, ReminderKind } from '../engine/systems/reminders';

// Findings 22, 24-26 of the review: the subscription lists every kind, a failed change is never shown
// as done, a clear reads a fresh sign-in first, and the client sends what the server will keep.

const rpc = vi.fn();
const getSession = vi.fn();
vi.mock('./supabase', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a), auth: { getSession: () => getSession() } } }));

const store = new Map<string, string>();
let sub: { endpoint: string; toJSON: () => unknown; unsubscribe: ReturnType<typeof vi.fn> } | null;
const subscribe = vi.fn();
const fetchMock = vi.fn();

const load = async () => {
  vi.resetModules();
  return import('./push');
};

beforeEach(() => {
  vi.stubEnv('VITE_PUSH_PUBLIC_KEY', 'AAAA');
  vi.stubEnv('VITE_SUPABASE_URL', 'https://x.test');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
  store.clear();
  rpc.mockReset().mockResolvedValue({ error: null });
  getSession.mockReset().mockResolvedValue({ data: { session: { access_token: 'tok' } } });
  fetchMock.mockReset().mockResolvedValue({ ok: true });
  sub = { endpoint: 'https://push.test/e1', toJSON: () => ({ keys: { p256dh: 'p', auth: 'a' } }), unsubscribe: vi.fn().mockResolvedValue(true) };
  subscribe.mockReset().mockImplementation(async () => sub);
  vi.stubGlobal('window', { PushManager: class {}, Notification: class {} });
  vi.stubGlobal('navigator', { serviceWorker: { ready: Promise.resolve({ pushManager: { getSubscription: async () => sub, subscribe } }) } });
  vi.stubGlobal('PushManager', class {});
  vi.stubGlobal('Notification', Object.assign(class {}, { permission: 'granted', requestPermission: async () => 'granted' }));
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const r = (kind: ReminderKind, at: number): Reminder => ({ kind, at, title: kind, body: '' });
const savedKinds = (): string[] => (rpc.mock.calls.find((c) => c[0] === 'save_push_subscription')![1] as { wanted: string[] }).wanted;

describe('the subscription lists every kind (finding 22)', () => {
  it('asks for opening reminders when they are on, and leaves them out when switched off', async () => {
    const push = await load();
    await push.enableReminders({});
    expect(savedKinds()).toEqual(['queue', 'seclusion', 'breakthrough', 'opening', 'gift', 'expedition', 'sectWar']);
    rpc.mockClear();
    await push.enableReminders({ opening: false });
    expect(savedKinds()).not.toContain('opening');
  });

  it('saves an older subscription again with the full list on the next visit, once, without asking the browser', async () => {
    const push = await load();
    store.set('ascendant-dao.reminder-kinds-saved', 'queue,seclusion,breakthrough,gift,expedition,sectWar');
    const requested = vi.fn();
    (Notification as unknown as { requestPermission: unknown }).requestPermission = requested;
    expect(await push.syncReminderKinds({})).toBe(true);
    expect(savedKinds()).toContain('opening');
    rpc.mockClear();
    expect(await push.syncReminderKinds({})).toBe(true);
    expect(rpc).not.toHaveBeenCalled();
    expect(requested).not.toHaveBeenCalled();
  });

  it('does not touch the server without a subscription or permission, and tries again after a failure', async () => {
    const push = await load();
    sub = null;
    expect(await push.syncReminderKinds({})).toBe(false);
    sub = { endpoint: 'e', toJSON: () => ({}), unsubscribe: vi.fn() };
    rpc.mockResolvedValueOnce({ error: { message: 'down' } });
    expect(await push.syncReminderKinds({})).toBe(false);
    expect(await push.syncReminderKinds({})).toBe(true);
    (Notification as unknown as { permission: string }).permission = 'denied';
    rpc.mockClear();
    expect(await push.syncReminderKinds({ gift: false })).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe('a clear uses a fresh sign-in (finding 24)', () => {
  it('reads the session again before sending, so an expired cached token is not used', async () => {
    const push = await load();
    getSession.mockResolvedValueOnce({ data: { session: { access_token: 'old' } } });
    await push.primeReminders();
    getSession.mockResolvedValueOnce({ data: { session: { access_token: 'fresh' } } });
    await push.primeReminders();
    expect(await push.sendSchedule([])).toBe(true);
    const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer fresh');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).items).toEqual([]);
  });

  it('reports false when the clear is rejected or there is no sign-in', async () => {
    const push = await load();
    await push.primeReminders();
    fetchMock.mockResolvedValueOnce({ ok: false });
    expect(await push.sendSchedule([])).toBe(false);
    getSession.mockResolvedValue({ data: { session: null } });
    await push.primeReminders();
    expect(await push.sendSchedule([])).toBe(false);
  });
});

describe('switching off is never shown as done when it failed (finding 25)', () => {
  it('throws when the server cannot be reached, leaves the subscription for a retry, and then succeeds', async () => {
    const push = await load();
    rpc.mockResolvedValueOnce({ error: { message: 'offline' } });
    await expect(push.disableReminders()).rejects.toThrow(/still on/);
    expect(sub!.unsubscribe).not.toHaveBeenCalled();
    await expect(push.disableReminders()).resolves.toBeUndefined();
    expect(sub!.unsubscribe).toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledTimes(2);
  });

  it('throws when the server worked but the browser would not unsubscribe, and drops the server again on retry', async () => {
    const push = await load();
    sub!.unsubscribe.mockResolvedValueOnce(false);
    await expect(push.disableReminders()).rejects.toThrow(/still on/);
    await expect(push.disableReminders()).resolves.toBeUndefined();
    expect(rpc.mock.calls.filter((c) => c[0] === 'drop_push_subscription')).toHaveLength(2);
  });

  it('throws when the network call itself throws', async () => {
    const push = await load();
    rpc.mockRejectedValueOnce(new Error('Failed to fetch'));
    await expect(push.disableReminders()).rejects.toThrow(/still on/);
  });

  it('a failed registration throws so nothing is saved by the caller', async () => {
    const push = await load();
    rpc.mockResolvedValueOnce({ error: { message: 'offline' } });
    await expect(push.enableReminders({ gift: false })).rejects.toThrow(/server could not be reached/);
  });
});

describe('the client sends what the server keeps (finding 26)', () => {
  const now = 1_800_000_000_000;
  it('keeps ten of eleven openings, soonest first', async () => {
    const push = await load();
    const items = Array.from({ length: 11 }, (_, i) => r('opening', now + (11 - i) * 3600_000));
    const { send, dropped } = push.fitSchedule(items);
    expect(send).toHaveLength(10);
    expect(dropped).toHaveLength(1);
    expect(dropped[0].at).toBe(now + 11 * 3600_000);
  });

  it('puts seclusion, queue and breakthrough ahead of any openings in a mixed schedule', async () => {
    const push = await load();
    const items = [
      ...Array.from({ length: 9 }, (_, i) => r('opening', now + (i + 1) * 60_000)),
      r('breakthrough', now + 9_000_000),
      r('queue', now + 8_000_000),
      r('seclusion', now + 7_000_000),
    ];
    const { send, dropped } = push.fitSchedule(items);
    expect(send.slice(0, 3).map((x) => x.kind)).toEqual(['seclusion', 'queue', 'breakthrough']);
    expect(send.filter((x) => x.kind === 'opening')).toHaveLength(push.OPENING_LIMIT);
    expect(dropped.map((x) => x.kind)).toEqual(['opening', 'opening']);
    // The soonest openings are the ones kept.
    expect(Math.max(...send.filter((x) => x.kind === 'opening').map((x) => x.at))).toBe(now + 7 * 60_000);
  });

  it('sendSchedule submits no more than the limit', async () => {
    const push = await load();
    await push.primeReminders();
    await push.sendSchedule(Array.from({ length: 15 }, (_, i) => r('opening', now + i * 60_000)));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).items).toHaveLength(push.SCHEDULE_LIMIT);
  });
});
