import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../engine/game';
import { createInitialState } from '../engine/state';
import { reconcile } from './settings';
import { sendDailyStats, shouldSend, statsRow } from './playStats';

const insert = vi.hoisted(() => vi.fn());
vi.mock('./supabase', () => ({ supabase: { from: () => ({ insert }) } }));
vi.mock('./settings', async (orig) => ({ ...(await orig<typeof import('./settings')>()), getSettings: () => ({ shareStats: true }) }));

describe('anonymous play statistics', () => {
  it('are off until the player says yes, as the privacy policy promised', () => {
    const fresh = reconcile(null);
    expect(fresh.shareStats).toBe(false);
    expect(fresh.statsAsked).toBe(false);
  });

  it('go once a day, from a living cultivator, never from itch, and only when allowed', () => {
    const base = { enabled: true, created: true, lastDay: '2026-10-05', today: '2026-10-06', itch: false };
    expect(shouldSend(base)).toBe(true);
    expect(shouldSend({ ...base, lastDay: '2026-10-06' })).toBe(false);
    expect(shouldSend({ ...base, enabled: false })).toBe(false);
    expect(shouldSend({ ...base, created: false })).toBe(false);
    expect(shouldSend({ ...base, itch: true })).toBe(false);
  });

  it('carry realm, life and hours, and nothing that names anyone', () => {
    const g = new Game(createInitialState(2, 0), 'test');
    g.createCharacter({ name: 'Secret Name', gender: 'male', root: { grade: 'human', elements: [{ element: 'fire', purity: 50 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    g.state.player.realm = 6;
    g.state.playSec = 5400;
    const row = statsRow(g.state);
    expect(row).toEqual({ realm: 6, life: 1, hours: 1.5 });
    expect(JSON.stringify(row)).not.toContain('Secret Name');
  });
});

describe('sending the daily row', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    insert.mockReset();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
  });
  const made = () => {
    const g = new Game(createInitialState(2, 0), 'test');
    g.state.created = true;
    return g.state;
  };

  it('a failed upload is not counted as sent: the next check tries again', async () => {
    const s = made();
    insert.mockResolvedValueOnce({ error: { message: 'down' } }).mockResolvedValueOnce({ error: null });
    await sendDailyStats(s);
    expect(store.size).toBe(0);
    await sendDailyStats(s);
    expect(insert).toHaveBeenCalledTimes(2);
    expect(store.size).toBe(1);
    await sendDailyStats(s);
    expect(insert).toHaveBeenCalledTimes(2);
  });

  it('two overlapping sends make one request', async () => {
    const s = made();
    insert.mockResolvedValue({ error: null });
    await Promise.all([sendDailyStats(s), sendDailyStats(s)]);
    expect(insert).toHaveBeenCalledTimes(1);
  });
});
