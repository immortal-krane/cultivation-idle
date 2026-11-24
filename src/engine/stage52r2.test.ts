import { beforeAll, describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { MONSTERS, REGIONS } from '../data/combat';
import { SKILL_ACTIONS } from '../data/skills';
import type { SkillActionDef } from '../data/types';
import { newSimGame } from './balance/sim';
import { deserialize } from './save';
import { SAVE_VERSION, type GameState } from './state';
import { planRoutine, restockDue, routineFromQueue } from './systems/routines';
import { foodsToLevel } from './systems/beasts';
import { queueShortages } from './systems/batchPlan';

// Stage 52, Release 2 (docs/STAGE-52-SAVE-TIME-R2-PLAN.md): set a routine up once.

const ORE = 'copper_ore';
const GATHER = 'mine_copper';

beforeAll(() => {
  const out = 't52_x';
  if (!ITEMS[out]) (ITEMS as Record<string, (typeof ITEMS)[string]>)[out] = { id: out, name: out, category: 'material', icon: '·', sellPrice: 1, description: 'test' } as (typeof ITEMS)[string];
  for (const id of ['t52_a', 't52_b']) {
    (SKILL_ACTIONS as Record<string, SkillActionDef>)[id] = { id, skill: 'forging', name: id, icon: '·', level: 1, intervalSec: 2, xp: 1, inputs: [{ itemId: ORE, qty: 15 }], outputs: [{ itemId: out, qty: 1 }] } as unknown as SkillActionDef;
  }
});

const shape = (s: GameState) => s.activityQueue.map((j) => (j.kind === 'craft' ? `${j.actionId}:${j.qty}` : j.kind));

describe('save 130', () => {
  it('a 129 save loads with empty routines, last jobs, gear to put back and restock rules', () => {
    const s = newSimGame(1).state as unknown as Record<string, unknown>;
    for (const k of ['routines', 'lastJobs', 'gearBefore', 'restock']) delete s[k];
    s.version = 129;
    const back = deserialize(JSON.stringify(s));
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.routines).toEqual([]);
    expect(back.lastJobs).toEqual({ craft: null, fight: null, last: null });
    expect(back.gearBefore).toBeNull();
    expect(back.restock).toEqual([]);
  });
});

describe('routines plan their supplies afresh', () => {
  it('[gather 10, A, gather 15, B] kept as a routine; loaded with 30 ore it adds only A and B', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    s.bank[ORE] = 5;
    game.queueBatchPlan('t52_a', 1);
    game.queueBatchPlan('t52_b', 1);
    expect(shape(s)).toEqual([`${GATHER}:10`, 't52_a:1', `${GATHER}:15`, 't52_b:1']);
    expect(routineFromQueue(s.activityQueue).filter((j) => j.kind === 'craft' && j.feeder)).toHaveLength(2);
    expect(game.saveRoutine('Morning')).toBe(true);
    s.activityQueue = [];
    s.bank[ORE] = 30;
    expect(game.loadRoutine(0)).toBe(2);
    expect(shape(s)).toEqual(['t52_a:1', 't52_b:1']);
  });

  it('loaded twice with no ore, the second load gathers its own and never counts the first one’s', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    s.bank[ORE] = 0;
    s.routines = [{ name: 'R', jobs: [{ kind: 'craft', actionId: 't52_a', qty: 1 }] }];
    game.loadRoutine(0);
    game.loadRoutine(0);
    expect(shape(s)).toEqual([`${GATHER}:15`, 't52_a:1', `${GATHER}:15`, 't52_a:1']);
  });

  it('a job you cannot do now is left out with its reason, and nothing is added that does not fit', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    const hard = Object.values(SKILL_ACTIONS).find((a) => a.level > 90)!;
    const plan = planRoutine(s, [{ kind: 'craft', actionId: hard.id, qty: 1 }]);
    expect(plan.jobs).toHaveLength(0);
    expect(plan.skipped[0].why).toMatch(/Requires/);
  });

  it('Again queues the last batch afresh', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    s.bank[ORE] = 100;
    game.queueCraft('t52_a', 2);
    expect(s.lastJobs).toMatchObject({ last: 'craft', craft: { actionId: 't52_a', qty: 2 } });
    s.activityQueue = [];
    expect(game.repeatLast()).toBe(1);
    expect(shape(s)).toEqual(['t52_a:2']);
  });
});

describe('a queued job changes in place', () => {
  it('only that job changes, and the next craft’s shortage follows', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    s.bank[ORE] = 30;
    game.queueCraft('t52_a', 1);
    game.queueCraft('t52_b', 1);
    expect(queueShortages(s)[1]).toEqual([]);
    game.editQueued(0, { qty: 2 });
    expect(shape(s)).toEqual(['t52_a:2', 't52_b:1']);
    expect(queueShortages(s)[1]).toEqual([{ itemId: ORE, qty: 15 }]);
    game.editQueued(1, { until: 5, keep: 3 });
    expect(s.activityQueue[1]).toMatchObject({ until: 5, keep: 3 });
  });
});

describe('hunting until you hold a drop', () => {
  it('stops at the held amount before the kill limit', () => {
    const game = newSimGame(3);
    const s = game.state;
    const region = REGIONS.find((r) => r.monsters.some((m) => MONSTERS[m].realm === 0 && MONSTERS[m].loot.length))!;
    const monster = region.monsters.find((m) => MONSTERS[m].realm === 0 && MONSTERS[m].loot.length)!;
    const drop = MONSTERS[monster].loot[0].itemId;
    s.activityQueue = [];
    s.bank[drop] = 0;
    expect(game.queueFight(region.id, monster, 1000, { until: { itemId: drop, qty: 1 } })).toBe(true);
    // Already held: the queue counts it done without a fight.
    s.bank[drop] = 1;
    game.runQueue();
    expect(s.activityQueue).toHaveLength(0);
  });

  it('a drop it cannot give is refused as a hunt target', () => {
    const game = newSimGame(3);
    const region = REGIONS.find((r) => r.monsters.length)!;
    game.state.activityQueue = [];
    game.queueFight(region.id, region.monsters[0], 5, { until: { itemId: 'no_such_item', qty: 3 } });
    expect(game.state.activityQueue[0]).not.toHaveProperty('until');
  });
});

describe('amounts and suggestions', () => {
  it('feeding to the next level uses just enough food', () => {
    const game = newSimGame(3);
    const s = game.state;
    const food = Object.keys(ITEMS).find((id) => (ITEMS[id] as { feedXp?: number }).feedXp) ?? null;
    if (!food || !s.beasts.owned.length) return;
    const uid = s.beasts.owned[0].uid;
    expect(foodsToLevel(s, uid, food, 1)).toBe(0);
  });

  it('a low-stock rule is due below its mark, and quiet once the queue brings it back', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    s.bank[ORE] = 2;
    expect(game.setRestock(ORE, 5, 20)).toBe(true);
    expect(restockDue(s).map((r) => r.itemId)).toEqual([ORE]);
    game.queueCraft(GATHER, 10);
    expect(restockDue(s)).toEqual([]);
  });

  it('refuses fractional marks instead of saving a different rule, new or existing', () => {
    const game = newSimGame(3);
    const s = game.state;
    expect(game.setRestock(ORE, 5.1, 5.9)).toBe(false);
    expect(game.setRestock(ORE, 5, 20.5)).toBe(false);
    expect(s.restock).toEqual([]);
    expect(game.setRestock(ORE, 5, 20)).toBe(true);
    expect(game.setRestock(ORE, 5.1, 5.9)).toBe(false);
    expect(s.restock.find((r) => r.itemId === ORE)).toMatchObject({ below: 5, to: 20 });
  });
});
