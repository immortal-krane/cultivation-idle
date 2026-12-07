import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hallGoalReward } from '../data/sectHalls';
import { Game } from '../engine/game';
import { createInitialState } from '../engine/state';
import type { Receipt } from '../engine/systems/receipts';

// Rewards the server keeps until the save has them (fair-play audit F3, docs/LOOPHOLE-AUDIT-2026-12-07.md).
// The server handed back every unsettled receipt, a settle took 100 of them, and the save remembered
// the last 200 it paid: with more than 300 waiting, the ones it had forgotten were paid again. And a
// receipt was settled once the save was written on this device, so a cloud copy written before the
// payment, opened elsewhere, never had it. Now they come 100 at a time, each hundred settled before
// the next is asked for, and a cloud cultivator's are settled once a write to the account carries them.

const server = vi.hoisted(() => {
  const s = {
    receipts: new Map<number, { slot: number; settled: boolean }>(),
    /** The most `open_receipts` hands back at once: none before migration 042, 100 after it. */
    limit: Infinity,
    settleCalls: 0,
    async rpc(fn: string, args: Record<string, unknown>) {
      if (fn === 'open_receipts') {
        const open = [...s.receipts.entries()].filter(([, r]) => r.slot === args.for_slot && !r.settled).map(([id]) => id).sort((a, b) => a - b);
        return { data: open.slice(0, s.limit).map((id) => ({ id, kind: 'sect_goal', gift_kind: null, gift_line: null, from_name: null, outcome: null, week: null, at: '2026-12-07T00:00:00Z' })), error: null };
      }
      if (fn === 'settle_receipts') {
        s.settleCalls++;
        // As migration 019 does: the first hundred of the list.
        for (const id of (args.ids as number[]).slice(0, 100)) {
          const r = s.receipts.get(id);
          if (r) r.settled = true;
        }
        return { data: null, error: null };
      }
      return { data: null, error: { code: 'PGRST202', message: 'Could not find the function' } };
    },
  };
  return s;
});

vi.mock('./supabase', () => ({ supabase: { rpc: (fn: string, args: Record<string, unknown>) => server.rpc(fn, args) } }));

const { collect, collectWaiting, followCloud, receiptsRidingWrite } = await import('./receipts');

function made(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  g.saveNow = () => true;
  return g;
}

/** `n` sect-goal shares waiting for slot 0, from id `from`. */
function waiting(n: number, from = 1): void {
  for (let i = 0; i < n; i++) server.receipts.set(from + i, { slot: 0, settled: false });
}

const share = (id: number): Receipt => ({ id, kind: 'sect_goal', gift_kind: null, gift_line: null, from_name: null, outcome: null, week: null, at: '2026-12-07T00:00:00Z' });
const unsettled = () => [...server.receipts.values()].filter((r) => !r.settled).length;

beforeEach(() => {
  server.receipts.clear();
  server.limit = Infinity;
  server.settleCalls = 0;
  followCloud(null);
});
afterEach(() => followCloud(null));

describe('rewards the server keeps', () => {
  it('pays 350 waiting shares once each, even from a server that hands them all back at once', async () => {
    const g = made();
    const each = hallGoalReward(g.state.player.realm);
    const before = g.state.spiritStones;
    waiting(350);
    // Opened twice, as a player would who came back later.
    await collectWaiting(g, 0);
    await collectWaiting(g, 0);
    expect(g.state.spiritStones - before).toBe(350 * each);
    expect(unsettled()).toBe(0);
  });

  it('asks for the next hundred only once the last is settled, and stops when a settle fails', async () => {
    const g = made();
    server.limit = 100;
    waiting(250);
    await collectWaiting(g, 0);
    expect(unsettled()).toBe(0);
    expect(server.settleCalls).toBe(3);
    // A save that cannot be written settles nothing, and asks for nothing more.
    const h = made();
    h.saveNow = () => false;
    waiting(150, 1000);
    await collectWaiting(h, 0);
    expect(unsettled()).toBe(150);
  });

  it('settles a cloud cultivator’s reward only once a write to the account that carries it succeeds', async () => {
    const g = made();
    let asked = 0;
    followCloud(() => asked++);
    waiting(1, 7);
    // A write already on its way when the reward is paid does not carry it.
    const earlier = receiptsRidingWrite();
    await collect(g, [share(7)]);
    expect(asked).toBeGreaterThan(0);
    earlier(true);
    await Promise.resolve();
    expect(server.receipts.get(7)!.settled).toBe(false);
    // A write that fails leaves it for the next.
    receiptsRidingWrite()(false);
    await Promise.resolve();
    expect(server.receipts.get(7)!.settled).toBe(false);
    receiptsRidingWrite()(true);
    await vi.waitFor(() => expect(server.receipts.get(7)!.settled).toBe(true));
  });

  it('a cultivator closed before the write leaves the reward unsettled, to be handed back and not paid twice', async () => {
    const g = made();
    followCloud(() => {});
    waiting(1, 9);
    const before = g.state.spiritStones;
    await collect(g, [share(9)]);
    followCloud(null);
    receiptsRidingWrite()(true);
    await Promise.resolve();
    expect(server.receipts.get(9)!.settled).toBe(false);
    const paid = g.state.spiritStones;
    expect(paid).toBeGreaterThan(before);
    // Opened again on this device: the save knows it paid it, so it is only settled.
    await collectWaiting(g, 0);
    expect(g.state.spiritStones).toBe(paid);
    expect(server.receipts.get(9)!.settled).toBe(true);
  });

  it('a write that fails after the player moved to another cultivator leaves its rewards unsettled', async () => {
    const g = made();
    followCloud(() => {});
    waiting(1, 11);
    await collect(g, [share(11)]);
    const write = receiptsRidingWrite();
    // Another cultivator opens; the first one's write then fails.
    followCloud(() => {});
    write(false);
    // The next cultivator's write does not settle what it never carried.
    receiptsRidingWrite()(true);
    await Promise.resolve();
    expect(server.receipts.get(11)!.settled).toBe(false);
  });
});
