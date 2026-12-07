import { describe, expect, it } from 'vitest';
import { REGIONS } from '../data/combat';
import { DAO_PERCENT_MAX, DAOS, type DaoId } from '../data/daos';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { QUEUE_MAX, TIMED_JOB_MIN_SEC, editJob, queuePaused, queueRunning, queueTimed, timedHoursProblem } from './systems/activityQueue';
import { contemplateBlocker } from './systems/dao';

// One queue for every activity (El [FATE]): crafts, fights and timed activities, done in turn.

const gather = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level <= 1 && a.inputs.length === 0)!;
const chop = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'woodcutting' && a.level <= 1 && a.inputs.length === 0)!;
const brew = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level <= 1 && a.inputs.length > 0)!;

describe('crafts in the queue', () => {
  it('is paused when it holds jobs and something started by hand took over, and not once it runs again', () => {
    const game = newSimGame(3);
    const s = game.state;
    expect(queuePaused(s)).toBe(false);
    game.queueCraft(gather.id, 3);
    game.runQueue();
    expect(queuePaused(s)).toBe(false);
    game.meditate();
    expect(queuePaused(s)).toBe(true);
    game.runQueue();
    expect(queuePaused(s)).toBe(false);
  });

  // The whole-game audit (2026-12-07): a batch queued while meditating sat paused all night. A first job
  // added while you only meditate starts at once; a queue you paused, still holding jobs, stays paused.
  it('a first job added while you meditate starts at once', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    game.meditate();
    game.queueCraft(gather.id, 3);
    expect(queueRunning(s)).toBe(true);
    expect(s.action).toMatchObject({ type: 'skill', actionId: gather.id });
  });

  it('a job added to a queue you paused leaves it paused', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    game.queueCraft(gather.id, 3);
    game.meditate(); // Pause
    game.queueCraft(chop.id, 2);
    expect(queuePaused(s)).toBe(true);
    expect(s.activityQueue).toHaveLength(2);
  });

  it('a first job added while you craft by hand does not take over', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.activityQueue = [];
    game.startSkill(chop.id);
    game.queueCraft(gather.id, 3);
    expect(s.action).toMatchObject({ type: 'skill', actionId: chop.id });
  });

  it('does each job its number of times, then the next, then meditates', () => {
    const game = newSimGame(3);
    const s = game.state;
    game.queueCraft(gather.id, 3);
    game.queueCraft(chop.id, 2);
    game.runQueue();
    expect(queueRunning(s)).toBe(true);
    expect(s.action).toMatchObject({ type: 'skill', actionId: gather.id });
    game.simulate((gather.intervalSec * 3 + chop.intervalSec * 2) * 1.5, 0.5);
    expect(s.activityQueue).toHaveLength(0);
    expect(s.action?.type).toBe('meditate');
    expect(s.stats.skillActions).toBe(5);
  });

  it('a job that cannot start waits at the back with its reason, and the rest go on', () => {
    const game = newSimGame(3);
    const s = game.state;
    for (const i of brew.inputs) s.bank[i.itemId] = 0;
    game.queueCraft(gather.id, 1);
    game.queueCraft(brew.id, 5);
    game.queueCraft(chop.id, 1);
    game.runQueue();
    game.simulate((gather.intervalSec + chop.intervalSec) * 2, 0.5);
    expect(s.activityQueue).toHaveLength(1);
    expect(s.activityQueue[0]).toMatchObject({ kind: 'craft', actionId: brew.id });
    expect(s.activityQueue[0].waiting).toBeTruthy();
    expect(s.log.some((l) => /waits its turn again/.test(l.text))).toBe(true);
    expect(s.stats[`made_${chop.outputs[0].itemId}`] ?? 0).toBeGreaterThan(0);
  });

  it('pauses when something is started by hand, and resumes where it was', () => {
    const game = newSimGame(3);
    const s = game.state;
    game.queueCraft(gather.id, 4);
    game.runQueue();
    game.simulate(gather.intervalSec * 2.2, 0.5);
    const made = s.activityQueue[0].kind === 'craft' ? s.activityQueue[0].made : 0;
    expect(made).toBeGreaterThan(0);
    game.startSkill(chop.id);
    expect(queueRunning(s)).toBe(false);
    game.simulate(chop.intervalSec * 2, 0.5);
    expect(s.activityQueue[0]).toMatchObject({ made });
    game.runQueue();
    expect(queueRunning(s)).toBe(true);
  });

  it(`holds at most ${QUEUE_MAX} jobs, and taking out the running one moves on`, () => {
    const game = newSimGame(3);
    const s = game.state;
    for (let i = 0; i < QUEUE_MAX + 2; i++) game.queueCraft(i === 1 ? chop.id : gather.id, 2);
    expect(s.activityQueue).toHaveLength(QUEUE_MAX);
    game.runQueue();
    game.unqueue(0);
    expect(s.action).toMatchObject({ type: 'skill', actionId: chop.id, queued: true });
  });
});

describe('timed activities in the queue', () => {
  it('meditates for its hours, then moves on to the next job', () => {
    const game = newSimGame(3);
    const s = game.state;
    expect(game.queueTimed('meditate', 0.5)).toBe(true);
    game.queueCraft(gather.id, 1);
    game.runQueue();
    expect(s.action).toMatchObject({ type: 'meditate', queued: true });
    game.simulate(1700, 1);
    expect(s.action).toMatchObject({ type: 'meditate', queued: true });
    game.simulate(200, 1);
    // Half an hour of meditation done, then the gathering, then home.
    expect(s.activityQueue).toHaveLength(0);
    expect(s.stats.skillActions).toBe(1);
    expect(s.log.some((l) => /Meditate done/.test(l.text))).toBe(true);
  });

  it('meditation has no end of its own, so it needs a number of hours', () => {
    const game = newSimGame(3);
    expect(game.queueTimed('meditate', 0)).toBe(false);
    expect(game.queueTimed('meditate', 10_000)).toBe(false);
    expect(game.queueTimed('contemplate', 1)).toBe(false);
  });

  it('a tiny positive duration is refused, never rounded to "until it stops"', () => {
    const game = newSimGame(3);
    const s = game.state;
    expect(game.queueTimed('meditate', 0.0001)).toBe(false);
    expect(game.queueTimed('temper', 0.0001)).toBe(false);
    expect(s.activityQueue.filter((j) => j.kind === 'timed' && j.sec === 0)).toHaveLength(0);
    expect(timedHoursProblem('meditate', 0.0001)).toMatch(/Too short/);
    expect(timedHoursProblem('meditate', 0)).toMatch(/never stops/);
    expect(queueTimed(s, 'meditate', TIMED_JOB_MIN_SEC / 3600)).toBe(true);
    // Intentional until-it-stops stays for the activities that support it.
    expect(game.queueTimed('temper', 0)).toBe(true);
    expect(s.activityQueue.at(-1)).toMatchObject({ kind: 'timed', activity: 'temper', sec: 0 });
  });

  it('editing a timed job validates the hours and keeps an unchanged length exactly', () => {
    const game = newSimGame(3);
    const s = game.state;
    game.queueTimed('meditate', 2);
    expect(editJob(s, 0, { hours: 0.0001 })).toBe(false);
    expect(editJob(s, 0, { hours: 0 })).toBe(false);
    expect(s.activityQueue[0]).toMatchObject({ sec: 7200 });
    // A short job (30 s) and a quarter hour keep their length when confirmed unchanged.
    s.activityQueue.push({ kind: 'timed', activity: 'temper', sec: 30, spent: 0 }, { kind: 'timed', activity: 'meditate', sec: 900, spent: 0 });
    editJob(s, 1, { hours: 30 / 3600 });
    editJob(s, 2, { hours: 0.25 });
    expect(s.activityQueue[1]).toMatchObject({ sec: 30 });
    expect(s.activityQueue[2]).toMatchObject({ sec: 900 });
    // Changing a short job to another too-short length is refused.
    expect(editJob(s, 1, { hours: 10 / 3600 })).toBe(false);
    expect(s.activityQueue[1]).toMatchObject({ sec: 30 });
  });

  it('a Dao contemplated until it stops moves on when it fills', () => {
    const game = newSimGame(3);
    const s = game.state;
    const id = (Object.keys(DAOS) as DaoId[]).find((d) => !contemplateBlocker(s, d))!;
    expect(id).toBeTruthy();
    expect(game.queueTimed('contemplate', 0, id)).toBe(true);
    game.queueCraft(gather.id, 1);
    game.runQueue();
    expect(s.action).toMatchObject({ type: 'contemplate', daoId: id, queued: true });
    // On the edge of its bottleneck: the next moments of contemplation fill it.
    s.daos[id].percent = DAO_PERCENT_MAX - 1e-6;
    // It fills on one tick, and contemplation sees it is full on the next.
    game.simulate(2, 1);
    expect(s.action).toMatchObject({ type: 'skill', actionId: gather.id, queued: true });
  });

  it('a fight, then a craft: the fight is left behind', () => {
    const game = newSimGame(3);
    const s = game.state;
    s.player.realm = 12;
    game.invalidate();
    const region = REGIONS[0];
    expect(game.queueFight(region.id, region.monsters[0], 1)).toBe(true);
    game.queueCraft(gather.id, 1);
    s.player.hp = 1e12;
    game.runQueue();
    expect(s.action).toMatchObject({ type: 'combat', queued: true });
    for (let i = 0; i < 2000 && s.action?.type === 'combat'; i++) {
      s.player.hp = 1e12;
      game.simulate(0.25, 0.25);
    }
    expect(s.action).toMatchObject({ type: 'skill', actionId: gather.id, queued: true });
    expect(s.combat).toBeNull();
  });

  it('moving a job to the front while the queue runs starts it', () => {
    const game = newSimGame(3);
    const s = game.state;
    game.queueCraft(gather.id, 5);
    game.queueTimed('meditate', 1);
    game.runQueue();
    game.moveQueuedEarlier(1);
    expect(s.action).toMatchObject({ type: 'meditate', queued: true });
    expect(s.activityQueue[1]).toMatchObject({ kind: 'craft', actionId: gather.id });
  });
});

describe('a save from before', () => {
  it('keeps both of its queues, in one list, the running one first', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    delete raw.activityQueue;
    raw.version = 104;
    raw.craftQueue = [{ actionId: gather.id, qty: 5, made: 2 }];
    raw.combatQueue = [{ regionId: REGIONS[0].id, monsterId: REGIONS[0].monsters[0], qty: 9, done: 4 }];
    raw.action = { type: 'combat', regionId: REGIONS[0].id, monsterId: REGIONS[0].monsters[0], queued: true };
    const s = upgradeRaw(raw);
    expect(s.activityQueue).toEqual([
      { kind: 'fight', regionId: REGIONS[0].id, monsterId: REGIONS[0].monsters[0], qty: 9, done: 4 },
      { kind: 'craft', actionId: gather.id, qty: 5, made: 2 },
    ]);
    expect(queueRunning(s)).toBe(true);
    expect('craftQueue' in s).toBe(false);
    expect('combatQueue' in s).toBe(false);
  });
});
