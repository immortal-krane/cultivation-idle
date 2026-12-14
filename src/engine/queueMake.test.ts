import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from '../data/combat';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { Game } from './game';
import { editJob, jobProgress } from './systems/activityQueue';
import { gradedItemId, isGraded, ITEMS } from '../data/items';
import { craftMark, craftRunDone } from './systems/activityQueue';
import { addItem, haveForCost } from './systems/inventory';
import { bonusChance } from './systems/skills';

// Times or Make for each queued job (Alexandregd, 2026-12-10): Times does the action so many times;
// Make keeps going until this job has put so many of the product in the bag, doubles and extra
// batches counted, and never what you held before it started.

const gather = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level <= 1 && a.inputs.length === 0)!;
const herb = gather.outputs[0].itemId;

/** A gatherer whose every haul has a good chance of coming twice. */
function luckyGatherer(seed = 3) {
  const g = newSimGame(seed);
  g.state.skills[gather.skill].comprehension[gather.id] = 1e9;
  g.invalidate();
  expect(bonusChance(g, gather)).toBeGreaterThan(0.5);
  return g;
}

/** Run until the queue is empty or the time is up. */
function runOut(g: Game, maxSec = 3 * 3600) {
  for (let t = 0; t < maxSec && g.state.activityQueue.length; t += 5) g.simulate(5, 1);
}

describe('Make: a craft until this job has made so many', () => {
  it('make stops at N produced, doubles counted, and counts only what this job made', () => {
    const g = luckyGatherer();
    const s = g.state;
    // Already held: not counted toward the job.
    s.bank[herb] = 100;
    const before = haveForCost(s, herb);
    expect(g.queueCraft(gather.id, 1, { make: 30 })).toBe(true);
    const job = s.activityQueue[0];
    expect(job).toMatchObject({ kind: 'craft', make: 30, produced: 0 });
    expect(jobProgress(job)).toBe('0 / 30 made');
    g.runQueue();
    runOut(g);
    expect(s.activityQueue.length).toBe(0);
    const made = haveForCost(s, herb) - before;
    expect(job.kind === 'craft' && job.produced).toBe(made);
    // Enough, and no more than one last haul past it (a triple at most).
    expect(made).toBeGreaterThanOrEqual(30);
    expect(made).toBeLessThan(30 + 3 * gather.outputs[0].qty);
    // Doubles came, so it took fewer times than it made.
    expect(job.kind === 'craft' && job.made).toBeLessThan(made);
    expect(s.log.some((l) => l.text.includes(`${gather.name} done, ${made} made.`))).toBe(true);
  });

  it('times still does the action N times, doubles or not', () => {
    const g = luckyGatherer();
    const s = g.state;
    g.queueCraft(gather.id, 30);
    const job = s.activityQueue[0];
    g.runQueue();
    runOut(g);
    expect(job.kind === 'craft' && job.made).toBe(30);
    expect(job.kind === 'craft' && job.make).toBeUndefined();
  });

  it('a job from an old save, with no make field, runs as Times', () => {
    const g = newSimGame(3);
    g.state.activityQueue.push({ kind: 'craft', actionId: gather.id, qty: 4, made: 0 });
    g.runQueue();
    runOut(g);
    expect(g.state.activityQueue.length).toBe(0);
    expect(g.state.log.some((l) => l.text.includes(`${gather.name} done, 4 times.`))).toBe(true);
  });

  it('a queued job switched to make keeps what it has done', () => {
    const g = newSimGame(3);
    g.queueCraft(gather.id, 10);
    const job = g.state.activityQueue[0];
    expect(editJob(g.state, 0, { make: 5 })).toBe(false);
    expect(job).toMatchObject({ make: 5, produced: 0 });
    expect(editJob(g.state, 0, { make: null })).toBe(false);
    expect(job.kind === 'craft' && job.make).toBeUndefined();
  });

  it('make offline: time away runs the job to N made and stops there', () => {
    const g = luckyGatherer();
    const s = g.state;
    const before = haveForCost(s, herb);
    g.queueCraft(gather.id, 1, { make: 40 });
    g.queueCraft(gather.id, 1, { make: 5 });
    g.runQueue();
    const back = s.lastUpdate + 3 * 3600 * 1000;
    const again = Game.fromState(s, 'make-away-test', back);
    expect(again.state.activityQueue.length).toBe(0);
    const made = haveForCost(again.state, herb) - before;
    expect(made).toBeGreaterThanOrEqual(45);
    expect(made).toBeLessThan(45 + 6 * gather.outputs[0].qty);
    expect(again.offlineSummary?.queue?.state).toBe('finished');
  });
});

describe('Make: a fight until its kills have dropped so many', () => {
  it('make a drop: stops once this job has dropped N, not counting what you held', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.player.realm = 12;
    g.invalidate();
    const region = REGIONS[0];
    const monsterId = region.monsters.find((id) => MONSTERS[id].loot.some((l) => l.chance >= 0.3))!;
    const drop = MONSTERS[monsterId].loot.filter((l) => l.chance >= 0.3).sort((a, b) => b.chance - a.chance)[0].itemId;
    s.bank[drop] = 50;
    const before = haveForCost(s, drop);
    expect(g.queueFight(region.id, monsterId, 500, { make: { itemId: drop, qty: 3 } })).toBe(true);
    const job = s.activityQueue[0];
    expect(job).toMatchObject({ kind: 'fight', make: { itemId: drop, qty: 3 }, got: 0 });
    g.runQueue();
    for (let i = 0; i < 20000 && s.activityQueue.length; i++) {
      s.player.hp = 1e12;
      g.simulate(0.25, 0.25);
    }
    expect(s.activityQueue.length).toBe(0);
    const got = job.kind === 'fight' ? (job.got ?? 0) : 0;
    expect(got).toBeGreaterThanOrEqual(3);
    // What the job counted is what landed (nothing else here gives that drop).
    expect(haveForCost(s, drop) - before).toBeGreaterThanOrEqual(got);
    expect(job.kind === 'fight' && job.done).toBeLessThan(500);
  });
});

describe('Make counts every grade', () => {
  it('a finer talisman, array or dish counts toward Make and "until you hold"', () => {
    const g = newSimGame(3);
    const s = g.state;
    const made = Object.values(SKILL_ACTIONS).find((a) => isGraded(a.outputs[0]?.itemId ?? '') && !ITEMS[a.outputs[0].itemId].pill && !ITEMS[a.outputs[0].itemId].equip)!;
    const out = made.outputs[0].itemId;
    expect(g.queueCraft(made.id, 1, { make: 3 })).toBe(true);
    const job = s.activityQueue[0] as Extract<(typeof s.activityQueue)[number], { kind: 'craft' }>;
    let mark = craftMark(s, job);
    addItem(s, gradedItemId(out, 4), 1);
    expect(craftRunDone(s, job, mark)).toBe(false);
    expect(job.produced).toBe(1);
    mark = craftMark(s, job);
    addItem(s, gradedItemId(out, 1), 2);
    expect(craftRunDone(s, job, mark)).toBe(true);
    expect(job.produced).toBe(3);
  });
});
