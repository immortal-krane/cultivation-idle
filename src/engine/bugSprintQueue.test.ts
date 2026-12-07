import { describe, expect, it } from 'vitest';
import { REGIONS } from '../data/combat';
import { CRAFT_JOB_MAX } from '../data/crafting';
import { gradedItemId } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { playerStats } from './stats';
import { queueRunning } from './systems/activityQueue';
import { batchJobs, canMakeNow, heldAfterQueue, planBatch, queueShortages, runsToHold } from './systems/batchPlan';
import { haveForCost } from './systems/inventory';
import { queueOutlook } from './systems/queueOutlook';
import { foreseeReminders } from './systems/reminders';

// The bug sprint of 2026-11-24, findings 8-16 and 23: the queue's fights and crafts, its plans, and
// what it tells the player, each reproduced as the audit found it, on a disposable character.

const RABBIT_REGION = REGIONS.find((r) => r.monsters.includes('spiritRabbit'))!.id;
const forge = SKILL_ACTIONS.forge_refining_stone;
const gather = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level <= 1 && a.inputs.length === 0)!;

function game() {
  const g = newSimGame(7);
  for (const k of Object.keys(g.state.bank)) delete g.state.bank[k];
  return g;
}

describe('8. too wounded to fight, wherever the fight stands in the queue', () => {
  it('a fight behind a craft that cannot start does not begin at 1 vitality', () => {
    const g = game();
    const s = g.state;
    s.player.hp = 1;
    g.queueCraft(forge.id, 1); // no copper: cannot start
    g.queueFight(RABBIT_REGION, 'spiritRabbit', 5);
    g.runQueue();
    expect(s.combat).toBeNull();
    expect(s.action?.type).not.toBe('combat');
    expect(s.activityQueue.some((j) => j.kind === 'fight' && /too wounded/.test(j.waiting ?? ''))).toBe(true);
  });

  it('the waiting fight does not stop a job that can run', () => {
    const g = game();
    const s = g.state;
    s.player.hp = 1;
    g.queueFight(RABBIT_REGION, 'spiritRabbit', 5);
    g.queueCraft(gather.id, 2);
    g.runQueue();
    expect(queueRunning(s)).toBe(true);
    expect(s.action).toMatchObject({ type: 'skill', actionId: gather.id });
  });

  it('once healed, the fight starts as before', () => {
    const g = game();
    const s = g.state;
    s.player.hp = playerStats(s, g.mods()).maxHp;
    g.queueFight(RABBIT_REGION, 'spiritRabbit', 5);
    g.runQueue();
    expect(s.action?.type).toBe('combat');
  });
});

describe('9. the healing a queued fight keeps is kept in the fight too', () => {
  it('six held, five kept: one is eaten, then the fight stops rather than eat the fifth', () => {
    const g = game();
    const s = g.state;
    const feast = 'dragon_blood_feast';
    s.autoHeal = { itemId: feast, thresholdPct: 50, heldDay: -1 };
    s.bank[feast] = 6;
    s.player.hp = playerStats(s, g.mods()).maxHp;
    g.queueFight(RABBIT_REGION, 'spiritRabbit', 100, { keepHeal: 5 });
    g.runQueue();
    expect(s.action?.type).toBe('combat');
    // Hurt, before any kill: one heal is above the reserve.
    s.player.hp = 1;
    g.simulate(0.25, 0.25);
    expect(s.bank[feast]).toBe(5);
    // Hurt again: at the reserve, the fight stops and waits its turn.
    s.player.hp = 1;
    g.simulate(0.25, 0.25);
    expect(s.bank[feast]).toBe(5);
    expect(s.action?.type).not.toBe('combat');
    expect(s.activityQueue[0]).toMatchObject({ kind: 'fight' });
    expect(s.activityQueue[0].waiting).toMatch(/Keeping your last 5/);
  });
});

describe('10. a plan too large for one job is split, never cut', () => {
  it('9,999 refining stones: 39,996 copper ore as five jobs, and all of it queued', () => {
    const g = game();
    const s = g.state;
    const plan = planBatch(s, forge.id, 9999);
    const mining = plan.jobs.filter((j) => j.actionId === 'mine_copper');
    expect(mining.reduce((a, j) => a + j.qty, 0)).toBe(39_996);
    expect(mining.every((j) => j.qty <= CRAFT_JOB_MAX)).toBe(true);
    const preview = batchJobs(plan, forge.id, { qty: 9999 }).length;
    const added = g.queueBatchPlan(forge.id, 9999);
    expect(added).toBe(preview);
    expect(s.activityQueue).toHaveLength(preview);
    const queuedOre = s.activityQueue.filter((j) => j.kind === 'craft' && j.actionId === 'mine_copper').reduce((a, j) => a + (j.kind === 'craft' ? j.qty : 0), 0);
    expect(queuedOre).toBe(39_996);
    // Saved and loaded, the same jobs.
    const back = JSON.parse(JSON.stringify(s.activityQueue));
    expect(back).toEqual(s.activityQueue);
  });

  it('a plan that does not fit adds nothing, and says so', () => {
    const g = game();
    const s = g.state;
    for (let i = 0; i < 18; i++) g.queueCraft(gather.id, 1);
    const before = JSON.stringify(s.activityQueue);
    expect(g.queueBatchPlan(forge.id, 9999)).toBe(0);
    expect(JSON.stringify(s.activityQueue)).toBe(before);
  });
});

describe('11. a batch of nothing', () => {
  it('zero runs is refused before anything changes, and does not throw', () => {
    const g = game();
    const s = g.state;
    const last = s.lastJobs ? JSON.stringify(s.lastJobs) : undefined;
    expect(() => g.queueBatchPlan(forge.id, 0)).not.toThrow();
    expect(g.queueBatchPlan(forge.id, 0)).toBe(0);
    expect(s.activityQueue).toHaveLength(0);
    expect(s.lastJobs ? JSON.stringify(s.lastJobs) : undefined).toBe(last);
  });
});

describe('12. "until I hold" counts what the queue ahead makes and spends', () => {
  it('ten stones already queued: none more asked for', () => {
    const g = game();
    const s = g.state;
    s.bank.copper_ore = 40;
    g.queueCraft(forge.id, 10);
    expect(heldAfterQueue(s, 'refining_stone')).toBe(10);
    expect(runsToHold(s, forge.id, 10)).toBe(0);
  });

  it('held now but spent by an earlier craft: asked for again', () => {
    const g = game();
    const s = g.state;
    // Forty copper ore held: "mine until I hold 40" needs nothing now. Ten forgings queued ahead
    // spend all forty, so by its turn it needs all forty again.
    s.bank.copper_ore = 40;
    expect(runsToHold(s, 'mine_copper', 40)).toBe(0);
    g.queueCraft(forge.id, 10);
    expect(heldAfterQueue(s, 'copper_ore')).toBe(0);
    expect(runsToHold(s, 'mine_copper', 40)).toBe(40);
  });
});

describe('13. any grade of a pill counts toward "until I hold"', () => {
  it('ten low-grade Qi Gathering Pills: the planner and the job agree it is done', () => {
    const g = game();
    const s = g.state;
    s.bank[gradedItemId('qi_gathering_pill', 0)] = 10;
    s.bank.spirit_grass = 300;
    expect(runsToHold(s, 'brew_qi_gathering', 10)).toBe(0);
    g.queueCraft('brew_qi_gathering', 1, { until: 10 });
    g.runQueue();
    expect(s.activityQueue).toHaveLength(0);
    expect(s.action?.type).not.toBe('skill');
    expect(haveForCost(s, 'qi_gathering_pill')).toBe(10);
  });
});

describe('14. a job that already holds its target needs nothing', () => {
  it('ten stones held, target ten, keep five copper with none in the ring: no shortage', () => {
    const g = game();
    const s = g.state;
    s.bank.refining_stone = 10;
    g.queueCraft(forge.id, 1, { until: 10, keep: 5 });
    // A first job queued while resting starts at once (2026-12-07), and this one is already met, so it
    // is done on the spot; either way nothing is short.
    expect(queueShortages(s)[0] ?? []).toEqual([]);
  });
});

describe('15. the planner promises only what you can make now', () => {
  it('ingredients only a higher-level recipe makes are named with what it needs, not queued', () => {
    const g = game();
    const s = g.state;
    // Bulk refining stones at level 1: what feeds them is made by recipes above level 1.
    const plan = planBatch(s, 'forge_bulk_refining', 1);
    for (const j of plan.jobs) expect(canMakeNow(s, SKILL_ACTIONS[j.actionId])).toBe(true);
    const lockedLine = plan.lines.find((l) => l.short > 0 && !l.recipe && /once you have/.test(l.source ?? ''));
    const anyLocked = plan.lines.some((l) => l.short > 0 && !l.recipe);
    expect(anyLocked).toBe(true);
    if (lockedLine) expect(lockedLine.source).toMatch(/level \d+|Realm|realm|lost recipe/i);
  });

  it('a queued craft you cannot make yet is not counted on to make anything', () => {
    const g = game();
    const s = g.state;
    s.activityQueue.push({ kind: 'craft', actionId: 'forge_bulk_refining', qty: 5, made: 0 });
    expect(heldAfterQueue(s, 'refining_stone')).toBe(0);
  });
});

describe('16 and 23. what the queue tells you about running out and finishing', () => {
  it('four copper for ten stones: the shortage comes after one craft, not nearly ten', () => {
    const g = game();
    const s = g.state;
    s.bank.copper_ore = 4;
    g.queueCraft(forge.id, 1, { until: 10 });
    g.runQueue();
    const o = queueOutlook(g)!;
    expect(o.stop.kind).toBe('runsOut');
    expect(o.stop.sec).toBeLessThan(forge.intervalSec * 2);
  });

  it('a reserve that stops even the first run: the shortage is now', () => {
    const g = game();
    const s = g.state;
    s.bank.copper_ore = 4;
    g.queueCraft(gather.id, 1);
    g.queueCraft(forge.id, 1, { until: 10, keep: 4 });
    g.runQueue();
    const o = queueOutlook(g)!;
    expect(o.stop.kind).toBe('runsOut');
    expect(o.stop.sec).toBeLessThanOrEqual(gather.intervalSec * 1.5);
  });

  it('mine 100 copper then forge 25 stones: outlook and reminder both say the queue finishes', () => {
    const g = game();
    g.queueCraft('mine_copper', 100);
    g.queueCraft(forge.id, 25);
    g.runQueue();
    const o = queueOutlook(g)!;
    expect(o.stop.kind).toBe('done');
    const now = Date.parse('2026-11-24T12:00:00Z');
    const r = foreseeReminders(g, now).find((x) => x.kind === 'queue');
    expect(r).toBeDefined();
    expect(Math.round((r!.at - now) / 1000)).toBe(Math.round(o.stop.sec!));
  });

  it('two jobs that each look supplied but share one stock: no "queue done" reminder', () => {
    const g = game();
    const s = g.state;
    s.bank.copper_ore = 40;
    g.queueCraft(forge.id, 10);
    g.queueCraft(forge.id, 10);
    g.runQueue();
    expect(queueOutlook(g)!.stop.kind).toBe('runsOut');
    expect(foreseeReminders(g, Date.now()).some((x) => x.kind === 'queue')).toBe(false);
  });
});
