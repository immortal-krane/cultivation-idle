import { beforeAll, describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import type { SkillActionDef } from '../data/types';
import { MONSTERS, REGIONS } from '../data/combat';
import { newSimGame } from './balance/sim';
import type { GameState } from './state';
import { planBatch, projectQueue } from './systems/batchPlan';
import { queueRoom } from './systems/activityQueue';
import { itemCount } from './systems/inventory';

// "Plan this batch" counts the jobs already queued (a player, 2026-11-21): two recipes that share an
// ingredient used to be planned each as if the queue were empty, so the second gathered too little.

const ORE = 'copper_ore';
const GATHER = 'mine_copper';

function recipe(id: string, inputs: { itemId: string; qty: number }[], out: string, qty = 1): void {
  if (!ITEMS[out]) (ITEMS as Record<string, (typeof ITEMS)[string]>)[out] = { id: out, name: out, category: 'material', icon: '·', sellPrice: 1, description: 'test' } as (typeof ITEMS)[string];
  const def = { id, skill: 'forging', name: id, icon: '·', level: 1, intervalSec: 2, xp: 1, inputs, outputs: [{ itemId: out, qty }] } as unknown as SkillActionDef;
  (SKILL_ACTIONS as Record<string, SkillActionDef>)[id] = def;
}

beforeAll(() => {
  recipe('t_x', [{ itemId: ORE, qty: 15 }], 't_item_x');
  recipe('t_y', [{ itemId: ORE, qty: 15 }], 't_item_y');
  // A bar from ore, made three at a time, that two goods share.
  recipe('t_bar', [{ itemId: ORE, qty: 2 }], 't_bar_item', 3);
  recipe('t_p', [{ itemId: 't_bar_item', qty: 2 }], 't_item_p');
  recipe('t_q', [{ itemId: 't_bar_item', qty: 1 }, { itemId: 't_item_p', qty: 1 }], 't_item_q');
});

const shape = (s: GameState) => s.activityQueue.map((j) => (j.kind === 'craft' ? `${j.actionId}:${j.qty}` : j.kind));

describe('planning a batch after jobs already queued', () => {
  it('5 ore, X and Y cost 15 each: [gather 10, X, gather 15, Y], and both are made', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    s.bank[ORE] = 5;
    expect(game.queueBatchPlan('t_x', 1)).toBe(2);
    expect(shape(s)).toEqual([`${GATHER}:10`, 't_x:1']);
    const plan = planBatch(s, 't_y', 1);
    expect(plan.lines[0]).toMatchObject({ need: 15, have: 0, short: 15 });
    expect(game.queueBatchPlan('t_y', 1)).toBe(2);
    expect(shape(s)).toEqual([`${GATHER}:10`, 't_x:1', `${GATHER}:15`, 't_y:1']);
    game.runQueue();
    game.simulate(4 * 3600, 1);
    expect(s.activityQueue).toHaveLength(0);
    expect(itemCount(s, 't_item_x')).toBe(1);
    expect(itemCount(s, 't_item_y')).toBe(1);
  });

  it('a job under way counts only what it still has to make', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.bank[ORE] = 0;
    s.activityQueue = [{ kind: 'craft', actionId: GATHER, qty: 20, made: 12 }];
    // 8 more ore still to come.
    expect(projectQueue(s).pool.get(ORE)).toBe(8);
    expect(planBatch(s, 't_x', 1).lines[0]).toMatchObject({ have: 8, short: 7 });
  });

  it('a surplus from an earlier job is used, not gathered again', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.bank[ORE] = 0;
    s.activityQueue = [{ kind: 'craft', actionId: GATHER, qty: 40, made: 0 }];
    const plan = planBatch(s, 't_x', 2);
    expect(plan.lines[0]).toMatchObject({ need: 30, have: 30, short: 0 });
    expect(plan.jobs).toEqual([]);
  });

  it('an earlier craft that cannot be afforded is not counted on', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.bank[ORE] = 5;
    // X costs 15 and nothing feeds it: it makes nothing, and spends nothing.
    s.activityQueue = [{ kind: 'craft', actionId: 't_x', qty: 1, made: 0 }];
    expect(projectQueue(s).pool.get(ORE)).toBe(5);
    expect(planBatch(s, 't_y', 1).lines[0]).toMatchObject({ have: 5, short: 10 });
  });

  it('two recipes sharing an intermediate: the bar made for one is there for the other', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.bank[ORE] = 0;
    s.bank.t_bar_item = 0;
    s.bank.t_item_p = 0;
    s.activityQueue = [];
    // Q needs 1 bar and a P; P needs 2 bars. One bar run (3 bars) covers both.
    const plan = planBatch(s, 't_q', 1);
    const bars = plan.jobs.filter((j) => j.actionId === 't_bar').reduce((n, j) => n + j.qty, 0);
    expect(bars).toBe(1);
    expect(game.queueBatchPlan('t_q', 1)).toBeGreaterThan(0);
    game.runQueue();
    game.simulate(2 * 3600, 1);
    expect(itemCount(s, 't_item_q')).toBe(1);
  });

  it('replanning after taking out or reordering a job sees the queue as it is now', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    s.bank[ORE] = 5;
    game.queueBatchPlan('t_x', 1);
    // Take out the gathering: X now cannot be afforded, so Y may count on the 5 held.
    game.unqueue(0);
    expect(planBatch(s, 't_y', 1).lines[0]).toMatchObject({ have: 5, short: 10 });
    // Put a 30-ore gather before X: X takes 15, and 20 is left for Y.
    s.activityQueue.unshift({ kind: 'craft', actionId: GATHER, qty: 30, made: 0 });
    expect(planBatch(s, 't_y', 1).lines[0]).toMatchObject({ have: 15, short: 0 });
  });

  it('a beast that may drop an ingredient is flagged, not counted', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    s.bank[ORE] = 0;
    const region = REGIONS.find((r) => r.monsters.some((m) => MONSTERS[m]?.loot.length))!;
    const monster = region.monsters.find((m) => MONSTERS[m]?.loot.length)!;
    const drop = MONSTERS[monster].loot[0].itemId;
    game.queueFight(region.id, monster, 5);
    expect(projectQueue(s).uncertain.has(ITEMS[drop]?.baseId ?? drop)).toBe(true);
  });

  it('a plan that does not fit adds nothing', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.bank[ORE] = 0;
    s.activityQueue = [];
    while (queueRoom(s) > 1) game.queueCraft('t_y', 1);
    const before = s.activityQueue.length;
    expect(game.queueBatchPlan('t_x', 1)).toBe(0);
    expect(s.activityQueue.length).toBe(before);
  });
});
