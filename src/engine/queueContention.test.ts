import { beforeAll, describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import type { SkillActionDef } from '../data/types';
import { newSimGame } from './balance/sim';
import { projectQueue } from './systems/batchPlan';
import { itemCount } from './systems/inventory';

// Two plans and one ore (the connections audit, 2026-11-30): what the queue promises, what it takes and
// what it makes must agree. Two recipes after the last of a material, the material taken away while
// they wait, and a reserve the player asked to keep.

const ORE = 'copper_ore';

function recipe(id: string, need: number, out: string): void {
  if (!ITEMS[out]) (ITEMS as Record<string, (typeof ITEMS)[string]>)[out] = { id: out, name: out, category: 'material', icon: '·', sellPrice: 1, description: 'test' } as (typeof ITEMS)[string];
  (SKILL_ACTIONS as Record<string, SkillActionDef>)[id] = { id, skill: 'forging', name: id, icon: '·', level: 1, intervalSec: 2, xp: 1, inputs: [{ itemId: ORE, qty: need }], outputs: [{ itemId: out, qty: 1 }] } as unknown as SkillActionDef;
}

beforeAll(() => {
  recipe('c_x', 15, 'c_item_x');
  recipe('c_y', 15, 'c_item_y');
});

describe('two queued recipes after the last ore', () => {
  it('makes the first, leaves the second waiting, never spends ore it does not have', () => {
    const game = newSimGame(5);
    const s = game.state;
    s.activityQueue = [
      { kind: 'craft', actionId: 'c_x', qty: 1, made: 0 },
      { kind: 'craft', actionId: 'c_y', qty: 1, made: 0 },
    ];
    s.bank[ORE] = 15;
    // The preview says the same: after X, nothing is left for Y.
    expect(projectQueue(s).pool.get(ORE) ?? 0).toBeLessThanOrEqual(0);
    game.runQueue();
    game.simulate(600, 1);
    expect(itemCount(s, 'c_item_x')).toBe(1);
    expect(itemCount(s, 'c_item_y')).toBe(0);
    expect(itemCount(s, ORE)).toBe(0);
    // Y did not vanish, and nothing went below zero.
    expect(s.activityQueue.some((j) => j.kind === 'craft' && j.actionId === 'c_y' && j.made === 0)).toBe(true);
  });
});

describe('a material taken away while a job waits for it', () => {
  it('stops at what is held: a gift or a sale mid-queue is not paid for twice', () => {
    const game = newSimGame(6);
    const s = game.state;
    s.activityQueue = [{ kind: 'craft', actionId: 'c_x', qty: 2, made: 0 }];
    s.bank[ORE] = 30;
    // Given away (to a child, a sale, a gift) before the queue gets to it.
    s.bank[ORE] = 20;
    game.runQueue();
    game.simulate(600, 1);
    expect(itemCount(s, 'c_item_x')).toBe(1);
    expect(itemCount(s, ORE)).toBe(5);
  });
});

describe('a reserve the player keeps', () => {
  it('is not spent by the queue', () => {
    const game = newSimGame(7);
    const s = game.state;
    s.bank[ORE] = 20;
    s.activityQueue = [{ kind: 'craft', actionId: 'c_x', qty: 1, made: 0, keep: 10 }];
    game.runQueue();
    game.simulate(600, 1);
    // 20 - 15 would leave 5, under the 10 kept: it is not made.
    expect(itemCount(s, 'c_item_x')).toBe(0);
    expect(itemCount(s, ORE)).toBe(20);
  });
});
