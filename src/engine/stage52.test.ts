import { describe, expect, it } from 'vitest';
import { DAILY_TASKS, dailyReward } from '../data/daily';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import type { GameState } from './state';
import { queueRunning, queueWaiting } from './systems/activityQueue';
import { claimDailyTask } from './systems/time';
import { feedPlan, goalMaker, heldAfterQueue } from './systems/batchPlan';
import { usableSources } from './systems/codex';
import { queueOutlook } from './systems/queueOutlook';
import { MONSTERS } from '../data/combat';
import { DUNGEONS } from '../data/dungeons';

// Stage 52, Release 1 (docs/STAGE-52-SAVE-TIME-R1-PLAN.md): finish routine tasks from where they show.

const smelt = () => Object.values(SKILL_ACTIONS).find((a) => a.inputs.length === 1 && a.inputs[0].itemId === 'copper_ore' && a.level <= 1)!;

function waitingOnOre() {
  const game = newSimGame(1);
  const s = game.state;
  s.activityQueue = [];
  s.bank.copper_ore = 0;
  game.queueCraft(smelt().id, 1);
  game.runQueue();
  game.simulate(2, 1); // the queue takes its first look at what it is waiting for
  return game;
}

describe('a waiting queue wakes when its supplies arrive', () => {
  it('starts within a couple of seconds of the ore arriving, not a minute later', () => {
    const game = waitingOnOre();
    const s = game.state;
    expect(queueWaiting(s)).toBe(true);
    s.bank.copper_ore = 50;
    game.simulate(2, 1);
    expect(queueRunning(s)).toBe(true);
  });

  it('a paused queue stays paused when the ore arrives', () => {
    const game = waitingOnOre();
    const s = game.state;
    game.meditate(); // Pause
    s.bank.copper_ore = 50;
    game.simulate(90, 1);
    expect(s.action).toEqual({ type: 'meditate' });
    expect(s.activityQueue).toHaveLength(1);
  });

  it('nothing arriving: it still waits out the minute', () => {
    const game = waitingOnOre();
    game.simulate(10, 1);
    expect(queueWaiting(game.state)).toBe(true);
  });
});

function withDone(s: GameState, done: number): void {
  s.daily.tasks = DAILY_TASKS.slice(0, 4).map((d) => ({ id: d.id, target: 1, base: 0, claimed: false }) as GameState['daily']['tasks'][number]);
  for (let i = 0; i < 4; i++) s.stats[DAILY_TASKS[i].stat] = i < done ? 5 : 0;
}

describe('claim every finished daily task at once', () => {
  it('gives what claiming each would, once, with one Chronicle line', () => {
    const one = newSimGame(1);
    const all = newSimGame(1);
    withDone(one.state, 3);
    withDone(all.state, 3);
    const stones = (s: GameState) => s.spiritStones;
    const before = stones(all.state);
    for (let i = 0; i < 4; i++) claimDailyTask(one, i);
    const logs = all.state.log.length;
    const receipt = all.claimAllDaily();
    expect(receipt).toMatch(/^Claimed 3 daily tasks/);
    expect(stones(all.state)).toBe(stones(one.state));
    expect(stones(all.state) - before).toBe(3 * dailyReward(all.state.player.realm).spiritStones);
    expect(all.state.log.length - logs).toBe(1);
    expect(all.state.daily.tasks.filter((t) => t.claimed)).toHaveLength(3);
    expect(all.claimAllDaily()).toBeNull();
  });
});

describe('a stuck craft mends itself', () => {
  it('queues the gathering it needs just before it, and a waiting queue goes on at once', () => {
    const game = waitingOnOre();
    const s = game.state;
    const at = s.activityQueue.findIndex((j) => j.kind === 'craft' && j.actionId === smelt().id);
    expect(feedPlan(s, at)?.jobs).toEqual([{ actionId: 'mine_copper', qty: smelt().inputs[0].qty }]);
    expect(game.queueFeeders(at)).toBe(1);
    expect(s.activityQueue.map((j) => (j.kind === 'craft' ? j.actionId : j.kind))).toEqual(['mine_copper', smelt().id]);
    expect(queueRunning(s)).toBe(true);
  });

  it('a paused queue gets the gathering but stays paused', () => {
    const game = waitingOnOre();
    const s = game.state;
    game.meditate();
    expect(game.queueFeeders(0)).toBe(1);
    expect(s.action).toEqual({ type: 'meditate' });
  });
});

describe('sources you can use come first', () => {
  it('copper ore: the mine you can work, lit on its recipe', () => {
    const game = newSimGame(1);
    expect(usableSources(game.state, 'copper_ore')[0]).toMatchObject({ ok: false, why: 'A page you have not opened yet' });
    game.state.tutorial.announced.push('skill:mining');
    const first = usableSources(game.state, 'copper_ore')[0];
    expect(first).toMatchObject({ ok: true, page: 'skill:mining', focus: 'recipe:mine_copper' });
  });

  it('a beast drop is lit on the beast', () => {
    const game = newSimGame(1);
    const drop = Object.values(MONSTERS).find((m) => m.realm === 0 && m.loot.length)!;
    const src = usableSources(game.state, drop.loot[0].itemId).find((x) => x.to?.startsWith('combat:'));
    expect(src?.focus).toMatch(/^beast:/);
  });

  it('a beast you can hunt comes before a dungeon chest that holds the same thing (Kit, 2026-12-05)', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.tutorial.announced.push('combat');
    s.player.realm = 12;
    let both = 0;
    for (const d of DUNGEONS) {
      for (const l of d.chest.loot) {
        const list = usableSources(s, l.itemId);
        const beast = list.findIndex((x) => x.ok && x.focus?.startsWith('beast:'));
        const chest = list.findIndex((x) => x.ok && x.to === 'combat:dungeons');
        if (beast < 0 || chest < 0) continue;
        both++;
        expect(beast, l.itemId).toBeLessThan(chest);
      }
    }
    expect(both).toBeGreaterThan(0);
  });

  it('a land your realm cannot reach is not offered (Phase 3: Spirit Severing was sent to The Void Margin)', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.tutorial.announced.push('world');
    s.player.realm = 5;
    const margin = usableSources(s, 'starfall_iron').find((x) => x.to === 'world:voidMargin');
    expect(margin).toMatchObject({ ok: false });
    expect(margin?.why).toMatch(/wants/);
    expect(margin?.chance).toBe(true); // the ground gives it up now and then
    s.player.realm = 6;
    expect(usableSources(s, 'starfall_iron').find((x) => x.to === 'world:voidMargin')?.ok).toBe(true);
  });
});

describe('can I log off', () => {
  it('done, runs short and paused read apart', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    s.bank.copper_ore = 1000;
    game.queueCraft(smelt().id, 3);
    game.runQueue();
    expect(queueOutlook(game)?.stop.kind).toBe('done');
    s.bank.copper_ore = smelt().inputs[0].qty; // enough for one of the three
    expect(queueOutlook(game)?.stop.kind).toBe('runsOut');
    game.meditate();
    expect(queueOutlook(game)).toMatchObject({ paused: true, stop: { kind: 'needsYou' } });
  });

  it('a goal the queue already covers says so', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.activityQueue = [];
    s.bank.copper_ore = 0;
    game.queueCraft('mine_copper', 20);
    expect(heldAfterQueue(s, 'copper_ore')).toBe(20);
    expect(goalMaker(s, 'copper_ore')?.id).toBe('mine_copper');
  });
});
