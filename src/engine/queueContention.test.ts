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

describe('what the queue will spend, and what is safe to sell (stage 67)', () => {
  it('counts the reserve: 30 ore, a craft of 15 keeping 10 leaves 5 safe to sell', async () => {
    const { readQueue, queueUses, safeToRemove, removalHoldsUp } = await import('./systems/queueProjection');
    const game = newSimGame(7);
    const s = game.state;
    s.activityQueue = [{ kind: 'craft', actionId: 'c_x', qty: 1, made: 0, keep: 10 }];
    s.bank[ORE] = 30;
    const r = readQueue(s);
    expect(queueUses(s, ORE, r)).toBe(15);
    expect(safeToRemove(s, ORE, r)).toBe(5);
    expect(removalHoldsUp(s, ORE, 6, r)).toBe(true);
    expect(removalHoldsUp(s, ORE, 5, r)).toBe(false);
    // And the engine agrees: sell 5 and the craft runs; sell 6 and it waits.
    s.bank[ORE] = 25;
    game.runQueue();
    game.simulate(600, 1);
    expect(itemCount(s, 'c_item_x')).toBe(1);
    const g2 = newSimGame(8);
    g2.state.activityQueue = [{ kind: 'craft', actionId: 'c_x', qty: 1, made: 0, keep: 10 }];
    g2.state.bank[ORE] = 24;
    g2.runQueue();
    g2.simulate(600, 1);
    expect(itemCount(g2.state, 'c_item_x')).toBe(0);
  });

  it('an already short queue is told apart from a shortage the sale would make', async () => {
    const { readQueue, safeToRemove, queueShortOf } = await import('./systems/queueProjection');
    const game = newSimGame(7);
    const s = game.state;
    s.activityQueue = [
      { kind: 'craft', actionId: 'c_x', qty: 1, made: 0 },
      { kind: 'craft', actionId: 'c_y', qty: 1, made: 0 },
    ];
    s.bank[ORE] = 20;
    const r = readQueue(s);
    // The second craft waits whatever you do; the first needs 15, so 5 can go.
    expect(queueShortOf(s, ORE, r)).toBe(true);
    expect(safeToRemove(s, ORE, r)).toBe(5);
    // Queue order changes the answer at once: with the ore crafts after a craft of nothing, the same.
    s.bank[ORE] = 50;
    expect(queueShortOf(s, ORE, readQueue(s))).toBe(false);
    expect(safeToRemove(s, ORE, readQueue(s))).toBe(20);
  });

  it('two grades of a pill both answer a recipe that takes any grade; a recipe naming a grade takes only it', async () => {
    const { readQueue, safeToRemove } = await import('./systems/queueProjection');
    const { costIds } = await import('./systems/inventory');
    const pill = Object.values(ITEMS).find((i) => i.pill && !i.baseId && costIds(i.id).length > 1)!;
    const [lowGrade, mid] = costIds(pill.id);
    (SKILL_ACTIONS as Record<string, SkillActionDef>).c_anyGrade = { id: 'c_anyGrade', skill: 'forging', name: 'x', icon: '·', level: 1, intervalSec: 2, xp: 1, inputs: [{ itemId: pill.id, qty: 4 }], outputs: [{ itemId: 'c_item_x', qty: 1 }] } as unknown as SkillActionDef;
    (SKILL_ACTIONS as Record<string, SkillActionDef>).c_oneGrade = { id: 'c_oneGrade', skill: 'forging', name: 'x', icon: '·', level: 1, intervalSec: 2, xp: 1, inputs: [{ itemId: lowGrade, qty: 4 }], outputs: [{ itemId: 'c_item_x', qty: 1 }] } as unknown as SkillActionDef;
    const game = newSimGame(9);
    const s = game.state;
    s.bank[lowGrade] = 3;
    s.bank[mid] = 3;
    s.activityQueue = [{ kind: 'craft', actionId: 'c_anyGrade', qty: 1, made: 0 }];
    // Four needed of six across both grades: two can go from either stack.
    let r = readQueue(s);
    expect(safeToRemove(s, mid, r)).toBe(2);
    expect(safeToRemove(s, lowGrade, r)).toBe(2);
    // A recipe that names the low grade cannot use the mid stack: it is short already, and the mid stack is free.
    s.activityQueue = [{ kind: 'craft', actionId: 'c_oneGrade', qty: 1, made: 0 }];
    r = readQueue(s);
    expect(safeToRemove(s, mid, r)).toBe(3);
    s.bank[lowGrade] = 5;
    r = readQueue(s);
    expect(safeToRemove(s, lowGrade, r)).toBe(1);
    expect(safeToRemove(s, mid, r)).toBe(3);
  });
});

describe('Sell spare (stage 67)', () => {
  it('fills in what the queue, a goal and a lock leave free, and nothing more', async () => {
    const { spareToSell } = await import('./systems/settlement');
    const game = newSimGame(7);
    const s = game.state;
    s.activityQueue = [{ kind: 'craft', actionId: 'c_x', qty: 1, made: 0, keep: 10 }];
    s.bank[ORE] = 30;
    expect(spareToSell(s, ORE)).toBe(5);
    // A goal of 28 asks for more than the queue does.
    s.goals = [{ itemId: ORE, qty: 28 } as (typeof s.goals)[number]];
    expect(spareToSell(s, ORE)).toBe(2);
    s.goals = [];
    s.locked = [ORE];
    expect(spareToSell(s, ORE)).toBe(0);
  });
});

describe('what the queue will spend, said where you sell or give', () => {
  it('counts what the queue will use of what you hold, and nothing it never touches', async () => {
    const { queueUses: queueWants } = await import('./systems/queueProjection');
    const game = newSimGame(7);
    const s = game.state;
    s.activityQueue = [
      { kind: 'craft', actionId: 'c_x', qty: 2, made: 0 },
      { kind: 'craft', actionId: 'c_y', qty: 1, made: 0 },
    ];
    s.bank[ORE] = 50;
    // Three crafts of 15 ore: 45 of the 50 are spoken for, 5 are free to sell.
    expect(queueWants(s, ORE)).toBe(45);
    // With too little for all of them, it counts the runs it can afford: one craft, 15 ore.
    s.bank[ORE] = 20;
    expect(queueWants(s, ORE)).toBe(15);
    // An item no queued craft uses is free.
    expect(queueWants(s, 'c_item_x')).toBe(0);
  });
});
