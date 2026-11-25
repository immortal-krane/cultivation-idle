import { beforeEach, describe, expect, it, vi } from 'vitest';

// A friend's profile card (platform/friends.ts, readFriendProfile) under failure: the interface review,
// 2026-11-24, finding 3. A question that did not get through is 'failed', to be asked again; only a
// real empty answer is 'none'. The server is a stand-in that answers as it is told.

let answer: { data?: unknown; error?: { code?: string; message?: string } } | 'throw' = { data: [] };
vi.mock('./supabase', () => ({
  supabase: {
    rpc: vi.fn(async () => {
      if (answer === 'throw') throw new Error('Failed to fetch');
      return { data: answer.data ?? null, error: answer.error ?? null };
    }),
  },
}));

async function fresh() {
  vi.resetModules();
  return import('./friends');
}

beforeEach(() => {
  answer = { data: [] };
});

describe("a friend's card", () => {
  it('is none when they have no card up', async () => {
    const f = await fresh();
    answer = { data: [] };
    expect(await f.readFriendProfile('them')).toBe('none');
  });

  it('is failed, not none, when the question did not get through, and comes once it does', async () => {
    const f = await fresh();
    answer = 'throw';
    expect(await f.readFriendProfile('them')).toBe('failed');
    answer = { error: { code: '57014', message: 'canceling statement due to statement timeout' } };
    expect(await f.readFriendProfile('them')).toBe('failed');
    // Asked again, it answers: what failed was never kept as none.
    answer = { data: [{ name: 'Lin Yuan' }] };
    const got = await f.readFriendProfile('them');
    expect(got === 'failed').toBe(false);
  });

  it('is none for good when the server has no cards at all (migration 026 not run)', async () => {
    const f = await fresh();
    answer = { error: { code: 'PGRST202', message: 'Could not find the function public.friend_profile' } };
    expect(await f.readFriendProfile('them')).toBe('none');
  });
});
