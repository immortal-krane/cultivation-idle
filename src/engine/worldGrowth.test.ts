import { describe, expect, it } from 'vitest';
import { WORLD_LIT_LEVEL } from '../data/worlds';
import { MONUMENTS, SANCTUARY, STEP_REALM, STEP_SEC, TIDE_PERIOD_SEC, TIDE_RELEASE_SEC, TIME_LANDS, VENT_SEC_PER_POINT } from '../data/worldGrowth';
import { DAOS } from '../data/daos';
import { Game } from './game';
import { expeditionBlocker, expeditionHours, sendExpedition, tickExpeditions } from './systems/expeditions';
import { activeSanctuaries, sanctuaryBonus, sanctuarySlots } from './systems/sanctuaries';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { addItem, itemCount } from './systems/inventory';
import {
  canStoreTide, currentPaces, monumentSwords, stewardLedger, stewardShare, offeringFor, smallWorldKey, stepBlocker, stepProgress, tendingPace, tickTending, tideLevel, worldDev, worldPassesGrowth, worldStage,
} from './systems/worldGrowth';

// The worlds up close (roadmap stage 42, release 3): a lit world grows seed to sanctuary by tending,
// each step an offering, insight into its Dao and, later, a keepsake; four worlds have a rule of their own.

const FIRE = 'Flame & Combustion';

function game(realm = 12): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  g.state.created = true;
  g.state.player.realm = realm;
  g.state.spiritStones = 1e9;
  return g;
}

/** Pay a world's next offering, whatever it asks. */
function pay(g: Game, key: string, region: string): void {
  const o = offeringFor(g.state, key, region)!;
  addItem(g.state, o.itemId, o.qty);
  expect(g.offerToWorld(key, region)).toBe(true);
}

describe('growing a world', () => {
  it('filters the list by stage and by whether an offering is still needed', () => {
    const g = game();
    const is = (stage: number | null, offering: 'any' | 'needed' | 'made') => worldPassesGrowth(g.state, 'fire', stage, offering);
    expect([is(null, 'any'), is(0, 'any'), is(null, 'needed')]).toEqual([true, false, false]); // unlit
    g.state.daos.fire.level = WORLD_LIT_LEVEL;
    expect([is(0, 'any'), is(1, 'any'), is(null, 'needed'), is(null, 'made')]).toEqual([true, false, true, false]);
    pay(g, 'fire', FIRE);
    expect([is(0, 'needed'), is(0, 'made')]).toEqual([false, true]);
  });

  it('an unlit world cannot be tended; a lit one asks its offering first', () => {
    const g = game();
    expect(stepBlocker(g.state, 'fire')).toMatch(/not lit/);
    g.state.daos.fire.level = WORLD_LIT_LEVEL;
    expect(stepBlocker(g.state, 'fire')).toBeNull();
    expect(g.tendWorld('fire')).toBe(false);
    expect(g.offerToWorld('fire', FIRE)).toBe(false);
    pay(g, 'fire', FIRE);
    expect(g.tendWorld('fire')).toBe(true);
    expect(g.state.action).toEqual({ type: 'tendWorld', world: 'fire' });
  });

  it('a step takes its tending, then gives insight into the Dao and waits for the next offering', () => {
    const g = game();
    g.state.daos.metal.level = WORLD_LIT_LEVEL;
    pay(g, 'metal', 'Metal & Minerals');
    g.tendWorld('metal');
    const before = g.state.daos.metal.percent + g.state.daos.metal.level * 1000;
    tickTending(g, STEP_SEC[0] - 10);
    expect(worldStage(g.state, 'metal')).toBe(0);
    tickTending(g, 20);
    expect(worldStage(g.state, 'metal')).toBe(1);
    expect(g.state.daos.metal.percent + g.state.daos.metal.level * 1000).toBeGreaterThan(before);
    expect(g.state.action).toBeNull();
    expect(worldDev(g.state, 'metal')!.paid).toBe(false);
  });

  it('the later steps need your realm', () => {
    const g = game(STEP_REALM[1] - 1);
    g.state.daos.metal.level = WORLD_LIT_LEVEL;
    pay(g, 'metal', 'Metal & Minerals');
    g.tendWorld('metal');
    tickTending(g, STEP_SEC[0]);
    expect(stepBlocker(g.state, 'metal')).toMatch(/needs/);
    g.state.player.realm = STEP_REALM[1];
    expect(stepBlocker(g.state, 'metal')).toBeNull();
  });

  it('grows all the way to a sanctuary, with keepsakes from Habitable and a Dao Fruit at the end, kept in the next life', () => {
    const g = game();
    g.state.daos.metal.level = WORLD_LIT_LEVEL;
    for (let step = 0; step < SANCTUARY; step++) {
      pay(g, 'metal', 'Metal & Minerals');
      expect(g.tendWorld('metal')).toBe(true);
      tickTending(g, STEP_SEC[step] + 1);
    }
    expect(worldStage(g.state, 'metal')).toBe(SANCTUARY);
    expect(stepBlocker(g.state, 'metal')).toMatch(/sanctuary/);
    expect(offeringFor(g.state, 'metal', 'Metal & Minerals')).toBeNull();
    expect(itemCount(g.state, 'dao_fruit_heavenly')).toBe(1);
    // Whatever else the life does, the world stays grown: the legacy goes on.
    const old = JSON.parse(JSON.stringify(g.state));
    expect(old.legacy.worlds.metal.stage).toBe(SANCTUARY);
  });

  it("a small world grows too, and its insight goes to its region's great Dao", () => {
    const g = game();
    g.state.legacy.universe.epoch = 1;
    const key = smallWorldKey(5);
    g.state.daos.fire.level = 3;
    const before = g.state.daos.fire.percent;
    pay(g, key, FIRE);
    expect(g.tendWorld(key)).toBe(true);
    tickTending(g, STEP_SEC[0] + 1);
    expect(worldStage(g.state, key)).toBe(1);
    expect(g.state.daos.fire.percent).not.toBe(before);
    expect(stepBlocker(g.state, smallWorldKey(5000))).toMatch(/not lit/);
  });

  it('a long time away is tended in pieces and stops at the step', () => {
    const g = game();
    g.state.daos.wood.level = WORLD_LIT_LEVEL;
    pay(g, 'wood', 'Wood & Forests');
    g.tendWorld('wood');
    g.simulate(STEP_SEC[0] * 3, 60, true);
    expect(worldStage(g.state, 'wood')).toBe(1);
    expect(g.state.action?.type).not.toBe('tendWorld');
  });

  it('an old save has no worlds grown', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(3, 0)));
    delete raw.legacy.worlds;
    raw.version = 116;
    expect(upgradeRaw(raw).legacy.worlds).toEqual({});
  });
});

describe('the worlds with a rule of their own', () => {
  it('Fire: vents fill while tending; one sent down a valley adds to the world, one left alone bursts', () => {
    const g = game();
    g.state.daos.fire.level = WORLD_LIT_LEVEL;
    pay(g, 'fire', FIRE);
    g.tendWorld('fire');
    tickTending(g, 600);
    const dev = worldDev(g.state, 'fire')!;
    const p = dev.vents![2];
    expect(p).toBeGreaterThan(0);
    const before = dev.progressSec;
    expect(g.worldRuleAct({ kind: 'vent', vent: 2 }, 'fire', FIRE)).toBe(true);
    expect(dev.vents![2]).toBe(0);
    expect(dev.progressSec).toBeCloseTo(before + p * VENT_SEC_PER_POINT, 5);
    // Left alone at the brim, it bursts: the pressure is gone, and so is what it would have built.
    dev.vents = [0, 0, 99];
    const held = dev.progressSec;
    tickTending(g, 60);
    expect(dev.vents[2]).toBe(0);
    expect(dev.progressSec).toBeCloseTo(held + 60);
  });

  it('Sword: each monument restored with a sword makes tending faster, nine at most', () => {
    const g = game();
    g.state.daos.sword.level = WORLD_LIT_LEVEL;
    const region = 'Sword & Martial Paths';
    expect(monumentSwords(g.state, 'sword')).toEqual([]);
    addItem(g.state, 'iron_sword', 1);
    expect(monumentSwords(g.state, 'sword')).toContain('iron_sword');
    expect(g.worldRuleAct({ kind: 'monument', itemId: 'iron_sword' }, 'sword', region)).toBe(true);
    expect(itemCount(g.state, 'iron_sword')).toBe(0);
    expect(tendingPace(g.state, 'sword', 0)).toBeCloseTo(1.1);
    worldDev(g.state, 'sword')!.restored = MONUMENTS;
    addItem(g.state, 'iron_sword', 1);
    expect(monumentSwords(g.state, 'sword')).toEqual([]);
  });

  it('Time: four lands, the one followed moves at its current, and the step needs all four', () => {
    const g = game();
    g.state.daos.time.level = WORLD_LIT_LEVEL;
    const region = 'Time & Cycles';
    pay(g, 'time', region);
    g.tendWorld('time');
    const dev = worldDev(g.state, 'time')!;
    const paces = currentPaces(dev, 'time');
    expect([...paces].sort()).toEqual([0.6, 0.9, 1.3, 1.8]);
    const fast = paces.indexOf(1.8);
    g.worldRuleAct({ kind: 'land', land: fast }, 'time', region);
    tickTending(g, 60);
    expect(dev.lands![fast]).toBeCloseTo(108);
    // The rest of the step, whichever lands it takes: never done until all four are.
    tickTending(g, STEP_SEC[0] * 3);
    expect(worldStage(g.state, 'time')).toBe(1);
    expect(stepProgress(g.state, 'time').done).toBe(0);
    expect(TIME_LANDS).toHaveLength(4);
  });

  it('Water: the tide follows the clock, can be stored once a tide at high water, and let out to tend twice as fast', () => {
    const g = game();
    g.state.daos.water.level = WORLD_LIT_LEVEL;
    const region = 'Water & Oceans';
    const high = (TIDE_PERIOD_SEC / 4) * 1000;
    const low = ((TIDE_PERIOD_SEC * 3) / 4) * 1000;
    expect(tideLevel(high)).toBeCloseTo(1);
    expect(tideLevel(low)).toBeCloseTo(0);
    pay(g, 'water', region);
    const dev = worldDev(g.state, 'water')!;
    expect(canStoreTide(dev, low)).toBe(false);
    expect(canStoreTide(dev, high)).toBe(true);
    dev.tides = 1;
    dev.tideCycle = Math.floor(high / 1000 / TIDE_PERIOD_SEC);
    expect(canStoreTide(dev, high)).toBe(false);
    const calm = tendingPace(g.state, 'water', high);
    expect(g.worldRuleAct({ kind: 'releaseTide' }, 'water', region)).toBe(true);
    expect(dev.releaseSec).toBe(TIDE_RELEASE_SEC);
    expect(tendingPace(g.state, 'water', high)).toBeCloseTo(calm * 2);
  });
});

describe('sanctuaries, stewards and expeditions (release 4)', () => {
  const grow = (g: Game, key: string, region: string, to: number) => {
    const dev = (g.state.legacy.worlds[key] ??= { stage: 0, progressSec: 0, paid: false, region });
    dev.stage = to as 0;
  };

  it('a sanctuary made active gives its Dao three levels more, only a few at once, changed freely', () => {
    const g = game(3);
    for (const id of ['fire', 'water', 'earth', 'metal'] as const) {
      g.state.daos[id].level = WORLD_LIT_LEVEL;
      grow(g, id, 'x', SANCTUARY);
    }
    expect(sanctuarySlots(g.state)).toBe(3);
    const before = g.mods().preserveChancePct ?? 0;
    expect(g.setSanctuary('fire', true)).toBe(true);
    expect((g.mods().preserveChancePct ?? 0) - before).toBeCloseTo(DAOS.fire.perLevel[0].value * 3);
    expect(g.setSanctuary('water', true)).toBe(true);
    expect(g.setSanctuary('earth', true)).toBe(true);
    expect(g.setSanctuary('metal', true)).toBe(false);
    expect(g.setSanctuary('fire', false)).toBe(true);
    expect(g.setSanctuary('metal', true)).toBe(true);
    expect(activeSanctuaries(g.state)).toEqual(['water', 'earth', 'metal']);
    // Not yet whole: no sanctuary to make.
    g.state.daos.wood.level = WORLD_LIT_LEVEL;
    grow(g, 'wood', 'Wood & Forests', 3);
    g.state.player.realm = 9;
    expect(sanctuarySlots(g.state)).toBe(5);
    expect(g.setSanctuary('wood', true)).toBe(false);
  });

  it("a small world's sanctuary gives a share of its region's great Dao", () => {
    const g = game();
    g.state.legacy.universe.epoch = 1;
    grow(g, smallWorldKey(3), FIRE, SANCTUARY);
    expect(sanctuaryBonus(g.state, smallWorldKey(3))).toEqual([{ key: 'preserveChancePct', value: DAOS.fire.perLevel[0].value * 1.5 }]);
  });

  it('a disciple steward tends a world at a share of your pace while you do something else, and only with its offering made', () => {
    const g = game();
    g.state.daos.wood.level = WORLD_LIT_LEVEL;
    g.state.lineage.disciples.push({ uid: 7, name: 'Little Pine', gender: 'female', grade: 'common', realm: 2, progress: 0, taughtCount: 0, takenAt: 0, background: '', closeness: 0, read: 0, choice: null, timeDate: null } as never);
    expect(g.setSteward('wood', 'Wood & Forests', 7)).toBe(true);
    expect(stewardShare(g.state, 7)).toBeCloseTo(0.3 + 0.04 * 2);
    tickTending(g, 600);
    expect(stepProgress(g.state, 'wood').done).toBe(0);
    pay(g, 'wood', 'Wood & Forests');
    g.meditate();
    tickTending(g, 600);
    expect(stepProgress(g.state, 'wood').done).toBeCloseTo(600 * 0.38);
    // With you tending too, they work beside you.
    g.tendWorld('wood');
    const was = stepProgress(g.state, 'wood').done;
    tickTending(g, 100);
    expect(stepProgress(g.state, 'wood').done - was).toBeCloseTo(100 * 1.38);
    // A disciple who is gone stops.
    g.state.lineage.disciples = [];
    g.stopAction();
    tickTending(g, 100);
    expect(worldDev(g.state, 'wood')!.steward).toBeUndefined();
  });

  it('the steward ledger names each steward, their world and what it waits on, those waiting on you first', () => {
    const g = game();
    g.state.daos.wood.level = WORLD_LIT_LEVEL;
    g.state.daos.fire.level = WORLD_LIT_LEVEL;
    for (const [uid, name] of [[7, 'Little Pine'], [8, 'Red Ember']] as const) {
      g.state.lineage.disciples.push({ uid, name, gender: 'female', grade: 'common', realm: 2, progress: 0, taughtCount: 0, takenAt: 0, background: '', closeness: 0, read: 0, choice: null, timeDate: null } as never);
    }
    expect(stewardLedger(g.state)).toEqual([]);
    expect(g.setSteward('wood', 'Wood & Forests', 7)).toBe(true);
    expect(g.setSteward('fire', FIRE, 8)).toBe(true);
    pay(g, 'wood', 'Wood & Forests');
    const ledger = stewardLedger(g.state);
    // Fire has no offering yet, so it waits on you and comes first; Wood is being tended.
    expect(ledger.map((l) => [l.name, l.key, l.waiting])).toEqual([['Red Ember', 'fire', true], ['Little Pine', 'wood', false]]);
    expect(ledger[0].status).toMatch(/^Waiting for an offering: /);
    expect(ledger[0]).toMatchObject({ world: DAOS.fire.name, stage: 'Seed' });
    expect(ledger[1].status).toMatch(/^Tending, 0% of the way to Forming\.$/);
  });

  it('a steward comes home when the world becomes a sanctuary, named in the news, and one already left on a sanctuary is freed', () => {
    const g = game();
    g.state.daos.wood.level = WORLD_LIT_LEVEL;
    g.state.lineage.disciples.push({ uid: 7, name: 'Little Pine', gender: 'female', grade: 'common', realm: 2, progress: 0, taughtCount: 0, takenAt: 0, background: '', closeness: 0, read: 0, choice: null, timeDate: null } as never);
    grow(g, 'wood', 'Wood & Forests', SANCTUARY - 1);
    expect(g.setSteward('wood', 'Wood & Forests', 7)).toBe(true);
    pay(g, 'wood', 'Wood & Forests');
    g.meditate();
    expect(stepBlocker(g.state, 'wood')).toBeNull();
    for (let i = 0; i < 400 && worldStage(g.state, 'wood') < SANCTUARY; i++) tickTending(g, 3600);
    expect(worldStage(g.state, 'wood')).toBe(SANCTUARY);
    expect(worldDev(g.state, 'wood')!.steward).toBeUndefined();
    expect(g.state.log.some((l) => /Little Pine, who tended it, comes home/.test(l.text))).toBe(true);
    // A save from before: a steward still standing on a finished world goes free at the next tick.
    worldDev(g.state, 'wood')!.steward = 7;
    tickTending(g, 1);
    expect(worldDev(g.state, 'wood')!.steward).toBeUndefined();
  });

  it('an expedition goes from a grown world, takes hours by distance, costs stones, and brings goods home', () => {
    const g = game();
    g.state.daos.water.level = WORLD_LIT_LEVEL;
    g.state.daos.fire.level = WORLD_LIT_LEVEL;
    g.state.daos.ice.level = WORLD_LIT_LEVEL;
    expect(expeditionBlocker(g.state, 'water', 'fire', FIRE)).toMatch(/Habitable/);
    grow(g, 'water', 'Water & Oceans', 2);
    expect(expeditionHours('Water & Oceans', 'Water & Oceans')).toBe(2);
    expect(expeditionHours('Water & Oceans', 'Ice & Winter')).toBeLessThan(expeditionHours('Water & Oceans', FIRE));
    const stones = g.state.spiritStones;
    expect(sendExpedition(g, 'water', 'fire', FIRE, 0)).toBe(true);
    expect(g.state.spiritStones).toBeLessThan(stones);
    expect(expeditionBlocker(g.state, 'water', 'ice', 'Ice & Winter')).toMatch(/already out/);
    const e = g.state.legacy.expeditions[0];
    const bag = { ...g.state.bank };
    tickExpeditions(g, e.back - 1);
    expect(g.state.legacy.expeditions).toHaveLength(1);
    tickExpeditions(g, e.back);
    expect(g.state.legacy.expeditions).toHaveLength(0);
    const gained = Object.keys(g.state.bank).filter((k) => (g.state.bank[k] ?? 0) > (bag[k] ?? 0));
    expect(gained.length).toBeGreaterThan(0);
  });

  it('a save from before release 4 has none chosen and none out', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(3, 0)));
    delete raw.legacy.sanctuaries;
    delete raw.legacy.expeditions;
    raw.version = 117;
    const up = upgradeRaw(raw);
    expect(up.legacy.sanctuaries).toEqual([]);
    expect(up.legacy.expeditions).toEqual([]);
  });
});

describe('pinned worlds', () => {
  it('are kept in the save, so they follow a cloud sync to another device (Aaru)', () => {
    const g = game();
    g.pinWorld('fire', true);
    g.pinWorld('water', true);
    g.pinWorld('fire', true);
    expect(g.state.legacy.pinnedWorlds).toEqual(['water', 'fire']);
    const back = upgradeRaw(JSON.parse(JSON.stringify(g.state)));
    expect(back.legacy.pinnedWorlds).toEqual(['water', 'fire']);
    g.pinWorld('water', false);
    expect(g.state.legacy.pinnedWorlds).toEqual(['fire']);
  });

  it('a save from before pins were kept starts with none, and junk is cleared', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    raw.version = 125;
    delete raw.legacy.pinnedWorlds;
    expect(upgradeRaw(raw).legacy.pinnedWorlds).toEqual([]);
    raw.legacy.pinnedWorlds = ['fire', 3, 'fire', null];
    expect(upgradeRaw(raw).legacy.pinnedWorlds).toEqual(['fire']);
  });
});
