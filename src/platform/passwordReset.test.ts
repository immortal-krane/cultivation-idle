import { beforeAll, describe, expect, it, vi } from 'vitest';

// A password reset link, as it really arrives: the link signs the browser in first, the account's
// cultivators start loading, and only then does it say it was a reset (security audit, 2026-12-22).
// The form for the new password appeared and went before it could be used.

type Handler = (event: string, session: unknown) => void;
const auth: { tell: Handler } = vi.hoisted(() => ({ tell: () => {} }));
const updateUser = vi.hoisted(() => vi.fn(async () => ({ data: { user: { id: 'u1', email: 'a@b.test' } }, error: null })));

vi.mock('./supabase', () => ({
  cloudConfigured: true,
  openedBySignInLink: true,
  renewSignIn: async () => false,
  supabase: {
    auth: {
      onAuthStateChange: (fn: Handler) => {
        auth.tell = fn;
      },
      getSession: async () => ({ data: { session: { user: { id: 'u1', email: 'a@b.test' } } } }),
      updateUser,
    },
    from: () => ({}),
    rpc: async () => ({ data: null, error: null }),
  },
}));
vi.mock('./supporter', async (actual) => ({ ...(await actual<typeof import('./supporter')>()), refreshSupporter: async () => {} }));
vi.mock('./cloudSaves', async (actual) => ({
  ...(await actual<typeof import('./cloudSaves')>()),
  listCloudSaves: async () => {
    await new Promise((r) => setTimeout(r, 20));
    return [];
  },
}));

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const user = { id: 'u1', email: 'a@b.test' };

beforeAll(() => {
  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k), key: (i: number) => [...store.keys()][i] ?? null, get length() { return store.size; } };
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('sessionStorage', storage);
  vi.stubGlobal('window', { addEventListener() {}, location: { origin: 'http://x', hash: '', search: '' }, localStorage: storage });
  vi.stubGlobal('document', { addEventListener() {}, visibilityState: 'visible', hidden: false });
});

describe('a password reset link', () => {
  it('keeps the new password form up until a password is set, then opens the account', async () => {
    const { SessionController } = await import('./session');
    const s = new SessionController();
    await s.init();
    auth.tell('INITIAL_SESSION', { user });
    auth.tell('PASSWORD_RECOVERY', { user });
    auth.tell('SIGNED_IN', { user });
    await wait(80);
    expect(s.getSnapshot().status).toBe('recovery');
    expect(await s.updatePassword('Xiao-Feng-1!')).toBeNull();
    expect(updateUser).toHaveBeenCalledOnce();
    await wait(60);
    expect(['roster', 'claim']).toContain(s.getSnapshot().status);
  });
});
