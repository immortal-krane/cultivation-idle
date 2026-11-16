import { describe, expect, it } from 'vitest';
import {
  BOLT_EVERY_SEC, BOLT_SEC, BOLT_WINDOW_SEC, DREAM_MAX_SEC, DREAM_PACE, DRIFT_EVERY_SEC, DRIFT_MAX, DRIFT_PACE, GARDEN_BEDS, GARDEN_GOODS, GARDEN_PACE,
  OMEN_EVERY_SEC, RULE_INFO, RULE_WORLDS, SPIRIT_BOUND_PACE, SPIRIT_EVERY_SEC, SPIRIT_REST_SEC, STEP_SEC,
} from '../data/worldGrowth';
import { WORLD_LIT_LEVEL } from '../data/worlds';
import { Game } from './game';
import { createInitialState } from './state';
import { addItem } from './systems/inventory';
import { offeringFor, tendingPace, tickTending, worldDev, worldStage } from './systems/worldGrowth';

// The six rule worlds that finish stage 42: Lightning, Life, Death, Stars, Dreams and the Void.

const REGION: Record<string, string> = {
  lightning: 'Thunder & Lightning',
  life: 'Life & Healing',
  death: 'Death & Underworld',
  star: 'Stars & Cosmos',
  dream: 'Dreams & Illusions',
  void: 'Space & Dimensions',
};

/** A game with this world lit, its first offering made and, if asked, being tended. */
function world(id: keyof typeof REGION, tend = true): Game {
  const g = new Game(createInitialState(19, 0), 'test');
  g.state.created = true;
  g.state.player.realm = 12;
  g.state.spiritStones = 1e9;
  g.state.daos[id as 'life'].level = WORLD_LIT_LEVEL;
  const o = offeringFor(g.state, id, REGION[id])!;
  addItem(g.state, o.itemId, o.qty + 100);
  expect(g.offerToWorld(id, REGION[id])).toBe(true);
  if (tend) expect(g.tendWorld(id)).toBe(true);
  return g;
}

const act = (g: Game, id: string, kind: string) => g.worldRuleAct({ kind } as never, id, REGION[id]);

describe('the six rule worlds that finish stage 42', () => {
  it('there are ten rule worlds, each with its rule said', () => {
    expect(Object.keys(RULE_WORLDS)).toHaveLength(10);
    for (const rule of Object.values(RULE_WORLDS)) expect(RULE_INFO[rule!].says.length).toBeGreaterThan(20);
  });

  it('Lightning: a bolt comes down every so often while tending, and caught within its window it builds the world', () => {
    const g = world('lightning');
    expect(act(g, 'lightning', 'catchBolt')).toBe(false);
    tickTending(g, BOLT_EVERY_SEC);
    const dev = worldDev(g.state, 'lightning')!;
    expect(dev.boltOpen).toBe(BOLT_WINDOW_SEC);
    const before = dev.progressSec;
    expect(act(g, 'lightning', 'catchBolt')).toBe(true);
    expect(dev.progressSec).toBeCloseTo(before + BOLT_SEC);
    // Missed, it grounds and is gone, and nothing is lost.
    tickTending(g, BOLT_EVERY_SEC + BOLT_WINDOW_SEC);
    expect(dev.boltOpen).toBe(0);
  });

  it('Life: each bed planted with the step’s goods makes tending this step faster, five at most, and the beds clear when it grows', () => {
    const g = world('life');
    for (let i = 0; i < GARDEN_BEDS; i++) expect(act(g, 'life', 'plantBed')).toBe(true);
    expect(act(g, 'life', 'plantBed')).toBe(false);
    expect(tendingPace(g.state, 'life', 0)).toBeCloseTo(1 + GARDEN_BEDS * GARDEN_PACE);
    tickTending(g, STEP_SEC[0]);
    expect(worldStage(g.state, 'life')).toBe(1);
    expect(worldDev(g.state, 'life')!.beds).toBe(0);
    expect(GARDEN_GOODS).toBeGreaterThan(0);
  });

  it('Death: spirits rise; laid to rest they build the world now, bound they speed the next step', () => {
    const g = world('death');
    tickTending(g, SPIRIT_EVERY_SEC * 3);
    const dev = worldDev(g.state, 'death')!;
    expect(dev.spirits).toBe(3);
    const before = dev.progressSec;
    expect(act(g, 'death', 'restSpirit')).toBe(true);
    expect(dev.progressSec).toBeCloseTo(before + SPIRIT_REST_SEC);
    expect(act(g, 'death', 'bindSpirit')).toBe(true);
    expect(act(g, 'death', 'bindSpirit')).toBe(true);
    expect(dev.bound).toBe(2);
    tickTending(g, STEP_SEC[0]);
    expect(worldStage(g.state, 'death')).toBe(1);
    expect(worldDev(g.state, 'death')!.boundNow).toBe(2);
    expect(tendingPace(g.state, 'death', 0)).toBeCloseTo(1 + 2 * SPIRIT_BOUND_PACE);
  });

  it('Stars: an omen shows while tending; read, it gives what it is, and unread it is replaced', () => {
    const g = world('star');
    expect(act(g, 'star', 'readOmen')).toBe(false);
    tickTending(g, OMEN_EVERY_SEC);
    const dev = worldDev(g.state, 'star')!;
    expect(dev.omen).toBeTruthy();
    const progress = dev.progressSec;
    expect(act(g, 'star', 'readOmen')).toBe(true);
    expect(dev.omen).toBeNull();
    // A favour may finish the step outright.
    const gave = dev.progressSec > progress || (dev.clearSec ?? 0) > 0 || (dev.extraGoods ?? 0) > 0 || worldStage(g.state, 'star') > 0;
    expect(gave).toBe(true);
  });

  it('Dreams: untended it dreams at a quarter pace, two hours at most; woken, the dream is tending', () => {
    const g = world('dream', false);
    tickTending(g, 600);
    const dev = worldDev(g.state, 'dream')!;
    expect(dev.dreams).toBeCloseTo(600 * DREAM_PACE);
    expect(dev.progressSec).toBe(0);
    tickTending(g, 1e6);
    expect(dev.dreams).toBe(DREAM_MAX_SEC);
    // While tended it does not dream.
    g.tendWorld('dream');
    tickTending(g, 10);
    expect(dev.dreams).toBe(DREAM_MAX_SEC);
    expect(act(g, 'dream', 'wakeDream')).toBe(true);
    expect(worldStage(g.state, 'dream')).toBe(1);
  });

  it('Void: fragments drift off while tending, three at most, each slower, and pulled back they bring a little', () => {
    const g = world('void');
    tickTending(g, DRIFT_EVERY_SEC * 3 + 1);
    const dev = worldDev(g.state, 'void')!;
    expect(dev.drifted).toBe(DRIFT_MAX);
    expect(tendingPace(g.state, 'void', 0)).toBeCloseTo(1 - DRIFT_MAX * DRIFT_PACE);
    const before = dev.progressSec;
    expect(act(g, 'void', 'pullFragment')).toBe(true);
    expect(dev.drifted).toBe(DRIFT_MAX - 1);
    expect(dev.progressSec).toBeGreaterThan(before);
  });
});
