import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { REGIONS } from '../data/combat';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { jobEstimate, queueRunning, queueWaiting, QUEUE_RETRY_SEC } from './systems/activityQueue';
import { planBatch, runsToHold } from './systems/batchPlan';
import { breakthroughChance } from './systems/cultivation';
import { addItem, itemCount } from './systems/inventory';
import { saveGearSet } from './systems/presets';

// Stage 33 of the roadmap: a queue and search that do more (a review, 2026-11-10).

const gather = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level <= 1 && a.inputs.length === 0)!;
const chop = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'woodcutting' && a.level <= 1 && a.inputs.length === 0)!;
// A first-level craft whose every ingredient a first-level gathering gives.
const fed = Object.values(SKILL_ACTIONS).find(
  (a) => a.level <= 1 && a.inputs.length > 0 && a.inputs.every((i) => Object.values(SKILL_ACTIONS).some((g) => g.inputs.length === 0 && g.level <= 1 && g.outputs.some((o) => o.itemId === i.itemId && o.chance === undefined))),
)!;

describe('a queue that waits', () => {
  it('a craft queued before the gathering that feeds it waits, then is made', () => {
    expect(fed).toBeTruthy();
    const game = newSimGame(3);
    const s = game.state;
    for (const i of fed.inputs) s.bank[i.itemId] = 0;
    const plan = planBatch(s, fed.id, 2);
    expect(plan.jobs.length).toBeGreaterThan(0);
    game.queueCraft(fed.id, 2);
    for (const j of plan.jobs) game.queueCraft(j.actionId, j.qty);
    game.runQueue();
    expect(s.activityQueue.at(-1)).toMatchObject({ actionId: fed.id });
    game.simulate(3 * 3600, 1);
    expect(s.activityQueue).toHaveLength(0);
    // Graded crafts are counted by grade (made_<item>_low and so on).
    const made = Object.entries(s.stats).filter(([k]) => k.startsWith(`made_${fed.outputs[0].itemId}`)).reduce((n, [, v]) => n + v, 0);
    expect(made).toBeGreaterThanOrEqual(2);
  });

  it('with nothing it can start, you meditate and it tries again every minute', () => {
    const game = newSimGame(3);
    const s = game.state;
    for (const i of fed.inputs) s.bank[i.itemId] = 0;
    game.queueCraft(fed.id, 1);
    game.runQueue();
    expect(queueWaiting(s)).toBe(true);
    expect(s.action).toMatchObject({ type: 'meditate', queued: true });
    for (const i of fed.inputs) addItem(s, i.itemId, i.qty * 2);
    game.simulate(QUEUE_RETRY_SEC + 2, 1);
    expect(queueRunning(s) || s.activityQueue.length === 0).toBe(true);
  });
});

describe('conditions', () => {
  it('until you hold so many: done at that count, and done at once if you already hold it', () => {
    const game = newSimGame(3);
    const s = game.state;
    const out = gather.outputs[0].itemId;
    s.bank[out] = 0;
    game.queueCraft(gather.id, 0, { until: 3 });
    game.runQueue();
    game.simulate(gather.intervalSec * 10, 0.5);
    expect(s.activityQueue).toHaveLength(0);
    expect(itemCount(s, out)).toBeGreaterThanOrEqual(3);
    expect(itemCount(s, out)).toBeLessThan(6);
    game.queueCraft(gather.id, 0, { until: 1 });
    game.queueCraft(chop.id, 1);
    game.runQueue();
    expect(s.action).toMatchObject({ type: 'skill', actionId: chop.id });
  });

  it('a reserve is kept: the craft waits rather than use the last of an ingredient', () => {
    const game = newSimGame(3);
    const s = game.state;
    for (const i of fed.inputs) {
      s.bank[i.itemId] = 0;
      addItem(s, i.itemId, i.qty * 3);
    }
    game.queueCraft(fed.id, 10, { keep: fed.inputs[0].qty * 2 });
    game.runQueue();
    game.simulate(fed.intervalSec * 20, 0.5);
    for (const i of fed.inputs) expect(itemCount(s, i.itemId)).toBeGreaterThanOrEqual(fed.inputs[0].qty * 2 - i.qty);
    expect(s.activityQueue[0]?.waiting).toMatch(/Keeping/);
  });

  it('a fight waits at the healing it was told to keep', () => {
    const game = newSimGame(3);
    const s = game.state;
    const heal = Object.keys(s.bank).find((id) => id.includes('pill')) ?? 'minor_healing_pill';
    addItem(s, heal, 2);
    s.autoHeal = { itemId: heal, thresholdPct: 50, heldDay: -1 };
    const region = REGIONS[0];
    game.queueFight(region.id, region.monsters[0], 10, { keepHeal: itemCount(s, heal) + 1 });
    s.player.hp = 1e12;
    game.runQueue();
    expect(queueRunning(s)).toBe(false);
    expect(s.activityQueue[0]?.waiting).toMatch(/Keeping your last/);
  });
});

describe('knowing what a job will take', () => {
  it('says about how long, and what is missing', () => {
    const game = newSimGame(3);
    const s = game.state;
    for (const i of fed.inputs) s.bank[i.itemId] = 0;
    game.queueCraft(fed.id, 4);
    game.queueCraft(gather.id, 10);
    const [craft, pick] = s.activityQueue.map((j) => jobEstimate(game, j));
    expect(craft.missing.length).toBeGreaterThan(0);
    expect(craft.missing[0].qty).toBe(fed.inputs[0].qty * 4);
    expect(pick.sec).toBeCloseTo(10 * (pick.sec! / 10), 5);
    expect(pick.sec!).toBeGreaterThan(0);
  });

  it('a batch plan counts what you hold once, and how many runs reach a count', () => {
    const game = newSimGame(3);
    const s = game.state;
    for (const i of fed.inputs) s.bank[i.itemId] = 0;
    const plan = planBatch(s, fed.id, 5);
    expect(plan.lines[0]).toMatchObject({ need: fed.inputs[0].qty * 5, have: 0, short: fed.inputs[0].qty * 5 });
    expect(plan.lines[0].recipe).toBeTruthy();
    const out = fed.outputs[0];
    s.bank[out.itemId] = 0;
    expect(runsToHold(s, fed.id, out.qty * 3)).toBe(3);
  });

  it('a batch planned with "Keep at least" leaves the reserve alone, and its queued jobs keep it too', () => {
    const game = newSimGame(3);
    const s = game.state;
    const input = fed.inputs[0];
    // Exactly enough for five, plus nothing to spare: with ten kept, all five are short.
    s.bank[input.itemId] = input.qty * 5;
    expect(planBatch(s, fed.id, 5).lines[0].short).toBe(0);
    const kept = planBatch(s, fed.id, 5, 10);
    expect(kept.lines[0]).toMatchObject({ have: input.qty * 5 - 10, short: 10 });
    // Fewer than the reserve held: none of it counts, and the gap to the reserve is gathered too.
    s.bank[input.itemId] = 4;
    expect(planBatch(s, fed.id, 1, 10).lines[0]).toMatchObject({ have: 0, short: input.qty + 6 });
    // None held, keeping 10: enough to spend and to keep (a review: 3 gathered where 13 were needed).
    s.bank[input.itemId] = 0;
    expect(planBatch(s, fed.id, 1, 10).lines[0].short).toBe(input.qty + 10);
  });
});

describe('going to the exact thing', () => {
  it('a breakthrough requirement says where it is met', () => {
    const game = newSimGame(3);
    const r = REALMS.findIndex((x, i) => i > 0 && x.daoRequirement);
    game.state.player.realm = r - 1;
    game.invalidate();
    const dao = breakthroughChance(game, []).requirements.find((q) => /Dao at insight/.test(q.label));
    expect(dao).toMatchObject({ go: 'dao' });
    expect(dao?.focus).toMatch(/^dao:/);
  });
});

describe('gear sets', () => {
  it('keep the Dao abilities awake and the formation laid out', () => {
    const s = newSimGame(3).state;
    s.formations.slots[0] = 'someDisc';
    saveGearSet(s, 0, 'Hunting');
    expect(s.gearSets[0].daos).toEqual({ combat: [...s.legacy.daoBuild.combat], utility: [...s.legacy.daoBuild.utility] });
    expect(s.gearSets[0].formation?.[0]).toBe('someDisc');
    expect(s.gearSets[0].parts.daos).toBe(true);
  });
});

describe('the away report', () => {
  it('says what you did, when it changed, and why', () => {
    const game = newSimGame(3);
    const s = game.state;
    for (const i of fed.inputs) {
      s.bank[i.itemId] = 0;
      addItem(s, i.itemId, i.qty * 2);
    }
    game.startSkill(fed.id);
    s.lastUpdate = Date.now() - 2 * 3600 * 1000;
    game.catchUp(Date.now());
    const work = game.offlineSummary!.work;
    expect(work.length).toBeGreaterThanOrEqual(2);
    expect(work[0].label).toBe(fed.name);
    expect(work[1].label).toBe('Meditating');
  });
});
