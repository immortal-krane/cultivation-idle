import { describe, expect, it } from 'vitest';
import { SOUL_REALM } from '../data/soul';
import { newSimGame } from './balance/sim';
import { deserialize as loadGame, serialize } from './save';
import { SKILL_ACTIONS } from '../data/skills';
import { queueRunning, queueWaiting, QUEUE_RETRY_SEC } from './systems/activityQueue';
import { queueShortages } from './systems/batchPlan';

// The queue from anywhere, reordered and cleared in bulk, and a default activity for when nothing is
// scheduled (a player, 2026-11-21).

const GATHER = 'mine_copper';

describe('reordering and taking out several', () => {
  it('a job moved keeps what it has done, and the one under way gives way to the new front', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    game.queueCraft(GATHER, 50);
    game.queueTimed('meditate', 1);
    game.runQueue();
    game.simulate(30, 1);
    expect(queueRunning(s)).toBe(true);
    const made = s.activityQueue[0].kind === 'craft' ? s.activityQueue[0].made : -1;
    expect(made).toBeGreaterThan(0);
    game.moveQueued(0, 1);
    expect(s.activityQueue[0]).toMatchObject({ kind: 'timed' });
    expect(s.activityQueue[1]).toMatchObject({ kind: 'craft', made });
    expect(s.action).toMatchObject({ type: 'meditate', queued: true });
    expect(queueRunning(s)).toBe(true);
  });

  it('a reorder that puts a craft before the gathering that feeds it shows the shortage', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    s.bank.copper_ore = 0;
    const smelt = Object.values(SKILL_ACTIONS).find(
      (a) => a.inputs.length === 1 && a.inputs[0].itemId === 'copper_ore',
    );
    if (!smelt) return;
    // Busy by hand, so the queue stays as it is planned (a first job queued while resting would start).
    game.startSkill(GATHER);
    game.queueCraft(GATHER, smelt.inputs[0].qty * 2);
    game.queueCraft(smelt.id, 2);
    expect(queueShortages(s)[1]).toEqual([]);
    game.moveQueued(1, 0);
    expect(queueShortages(s)[0][0]).toMatchObject({ itemId: 'copper_ore', qty: smelt.inputs[0].qty * 2 });
  });

  it('takes out the ticked jobs at once, and moves on if the running one went', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    game.queueCraft(GATHER, 50);
    game.queueTimed('meditate', 1);
    game.queueCraft(GATHER, 7);
    game.runQueue();
    game.unqueueMany([0, 2]);
    expect(s.activityQueue).toHaveLength(1);
    expect(s.activityQueue[0]).toMatchObject({ kind: 'timed' });
    expect(queueRunning(s)).toBe(true);
  });
});

describe('the default activity', () => {
  it('meditation by default when the queue is done, as before', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    game.queueCraft(GATHER, 2);
    game.runQueue();
    game.simulate(60, 1);
    expect(s.activityQueue).toHaveLength(0);
    expect(s.action).toMatchObject({ type: 'meditate', idle: true });
  });

  it('nurtures the soul when the queue is done, once chosen and open', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.player.realm = SOUL_REALM;
    game.setIdleActivity('nurtureSoul');
    s.activityQueue = [];
    game.queueCraft(GATHER, 2);
    game.runQueue();
    game.simulate(60, 1);
    expect(s.action).toMatchObject({ type: 'nurtureSoul', idle: true });
  });

  it('the queue-done message names the default activity actually started', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.player.realm = SOUL_REALM;
    game.setIdleActivity('nurtureSoul');
    s.activityQueue = [];
    game.queueCraft(GATHER, 1);
    game.runQueue();
    game.simulate(60, 1);
    const done = s.log.filter((l) => /Queue: all done/.test(l.text)).at(-1);
    expect(done?.text).toMatch(/nurture your soul, your default activity/);
    expect(done?.text).not.toMatch(/meditat/);
  });

  it('meditates instead, and says why, when the default cannot be done', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.player.realm = 0;
    game.setIdleActivity('nurtureSoul');
    s.activityQueue = [];
    game.queueCraft(GATHER, 1);
    game.runQueue();
    game.simulate(30, 1);
    expect(s.action).toMatchObject({ type: 'meditate', idle: true });
    expect(s.log.some((l) => /cannot be done now/.test(l.text))).toBe(true);
  });

  it('waits in the default activity while every job waits, and tries again', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.player.realm = SOUL_REALM;
    game.setIdleActivity('nurtureSoul');
    s.activityQueue = [];
    s.bank.copper_ore = 0;
    const smelt = Object.values(SKILL_ACTIONS).find(
      (a) => a.inputs.length === 1 && a.inputs[0].itemId === 'copper_ore' && a.level <= 1,
    );
    if (!smelt) return;
    game.queueCraft(smelt.id, 1);
    game.runQueue();
    expect(queueWaiting(s)).toBe(true);
    expect(s.action).toMatchObject({ type: 'nurtureSoul', queued: true, idle: true });
    expect(queueRunning(s)).toBe(false);
    s.bank.copper_ore = 100;
    game.simulate(QUEUE_RETRY_SEC + 2, 1);
    expect(queueRunning(s) || s.activityQueue.length === 0).toBe(true);
  });

  it('Stop and a paused queue are left as you chose', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    game.queueCraft(GATHER, 500);
    game.runQueue();
    game.stopAction();
    game.simulate(30, 1);
    expect(s.action).toBeNull();
    game.runQueue();
    game.meditate(); // Pause
    game.simulate(30, 1);
    expect(s.action).toEqual({ type: 'meditate' });
    expect(s.activityQueue).toHaveLength(1);
  });

  it('a manual craft that runs out gives way to the default activity, away or not', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    s.bank.copper_ore = 0;
    const smelt = Object.values(SKILL_ACTIONS).find(
      (a) => a.inputs.length === 1 && a.inputs[0].itemId === 'copper_ore' && a.level <= 1,
    );
    if (!smelt) return;
    s.bank.copper_ore = smelt.inputs[0].qty * 2;
    game.startSkill(smelt.id);
    game.simulate(600, 5);
    expect(s.action).toMatchObject({ type: 'meditate', idle: true });
  });

  it('is kept in the save, and an old save gets meditation', () => {
    const game = newSimGame(1);
    game.state.player.realm = SOUL_REALM;
    game.setIdleActivity('nurtureSoul');
    const back = loadGame(serialize(game.state));
    expect(back.idleActivity).toBe('nurtureSoul');
    const old = JSON.parse(serialize(game.state));
    delete old.idleActivity;
    old.version = 126;
    delete old.sum;
    expect(loadGame(JSON.stringify(old)).idleActivity).toBe('meditate');
  });
});
