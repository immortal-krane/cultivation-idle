import { describe, expect, it, vi } from 'vitest';

// Ranked Ascent, step 4: the season board is read highest first, a tie to whoever reached it first,
// and only the season asked for. The database does the ordering, so this checks what it is asked.

const calls: [string, ...unknown[]][] = [];
const rows = [
  { user_id: 'a', name: 'Mei Lan', realm: 3, stage: 2, reached_at: '2026-12-06T10:00:00Z' },
  { user_id: 'b', name: 'Bai Shu', realm: 1, stage: 4, reached_at: '2026-12-06T11:00:00Z' },
];
function chain(): unknown {
  const q: Record<string, unknown> = {};
  for (const m of ['from', 'select', 'eq', 'order', 'limit', 'lte', 'gt'])
    q[m] = (...a: unknown[]) => (calls.push([m, ...a]), q);
  q.then = (ok: (v: unknown) => void) => ok({ data: rows, error: null });
  return q;
}
vi.mock('./supabase', () => ({ supabase: { from: (t: string) => (calls.push(['from', t]), chain()) } }));

describe('the season board', () => {
  it('asks for one season, highest realm and stage first, ties to the earliest', async () => {
    const { fetchSeasonBoard, SEASON_BOARD_SIZE } = await import('./rankedAscent');
    const got = await fetchSeasonBoard('season-1');
    expect(calls).toEqual([
      ['from', 'ranked_ascent'],
      ['select', 'user_id, name, realm, stage, reached_at'],
      ['eq', 'season', 'season-1'],
      ['order', 'realm', { ascending: false }],
      ['order', 'stage', { ascending: false }],
      ['order', 'reached_at', { ascending: true }],
      ['limit', SEASON_BOARD_SIZE],
    ]);
    expect(got.map((r) => [r.name, r.realm, r.stage])).toEqual([
      ['Mei Lan', 3, 2],
      ['Bai Shu', 1, 4],
    ]);
    expect(got[0].reachedAt).toBe(Date.parse('2026-12-06T10:00:00Z'));
  });
});
