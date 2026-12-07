import { describe, expect, it } from 'vitest';
import { beastXpForLevel, BEAST_GIFTS, BRED_HATCH_MULT, CROSS_PURITY_COST, CROSS_TAKE, CROSS_TAKE_PURITY, PAIR_EGG_SEC, PAIR_MIN_LEVEL, PURITY_MAX, WILD_PURITY } from '../data/beasts';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type BeastInstance } from './state';
import { beastLevel, beastModifiers, beastPurity, bindBlocker, breedPreview, crossTake, inPair, pairBlocker, tickBeasts, youngBlood } from './systems/beasts';
import { BEAST_BY_ID, CROSS_SHARE } from '../data/beasts';
import { nextCarry } from './systems/carry';

// Roadmap stage 56, Release 1: pairs, eggs and young (docs/STAGE-56-BEASTS-PLAN.md).

function game(seed = 7): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.abode.rooms.beastPen = 5;
  g.state.skills.beastTaming.xp = 1e12;
  g.state.player.realm = 8; // the taming cap follows the realm
  g.state.beasts.nextUid = 10;
  return g;
}

const mature = beastXpForLevel(PAIR_MIN_LEVEL);
const beast = (uid: number, species: string, xp = mature, purity?: number, gift?: string): BeastInstance => ({ uid, species, xp, bound: 0, purity, gift });

describe('pairs lay eggs', () => {
  it('pairs only two Mature beasts of one kind, and takes them from your side', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox'), beast(2, 'cloudFox'), beast(3, 'jadeRabbit'), beast(4, 'cloudFox', 10)];
    g.state.beasts.companions = [1, null, null, null];
    // Two kinds cross only from Beast Taming 50 (roadmap stage 66).
    const xp = g.state.skills.beastTaming.xp;
    g.state.skills.beastTaming.xp = 0;
    expect(pairBlocker(g.state, 1, 3)).toMatch(/different kinds cross only/);
    g.state.skills.beastTaming.xp = xp;
    expect(pairBlocker(g.state, 1, 4)).toMatch(/Mature/);
    expect(pairBlocker(g.state, 1, 1)).toMatch(/itself/);
    expect(g.setPair(1, 2)).toBe(true);
    expect(g.state.beasts.companions[0]).toBeNull();
    expect(inPair(g.state, 2)).toBe(true);
    expect(bindBlocker(g.state, 2)).toMatch(/breeding/);
    g.setCompanion(0, 1);
    expect(g.state.beasts.companions[0]).toBeNull();
  });

  it('lays an egg every 8 hours into a free incubator, which hatches four times faster with its parents’ blood', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox', mature, 80), beast(2, 'cloudFox', mature, 90)];
    g.setPair(1, 2);
    tickBeasts(g, PAIR_EGG_SEC - 10);
    expect(g.state.beasts.incubators.every((i) => i === null)).toBe(true);
    tickBeasts(g, 20);
    const inc = g.state.beasts.incubators.find((i) => i !== null)!;
    expect(inc.eggItem).toBe('egg_cloudFox');
    expect(inc.blood!.purity).toBeGreaterThanOrEqual(81);
    expect(inc.blood!.purity).toBeLessThanOrEqual(92);
    expect(g.state.beasts.pair!.laid).toBe(1);
    expect(PAIR_EGG_SEC).toBe(8 * 3600);
    tickBeasts(g, BEAST_BY_ID.cloudFox.hatchSec / BRED_HATCH_MULT + 5);
    const young = g.state.beasts.owned.find((b) => b.uid >= 10)!;
    expect(young.species).toBe('cloudFox');
    expect(young.purity).toBe(inc.blood!.purity);
  });

  it('with every incubator full the egg waits in the pen, and the pair rests', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox'), beast(2, 'cloudFox')];
    g.state.beasts.incubators = g.state.beasts.incubators.map(() => ({ eggItem: 'egg_chaosHundun', progressSec: 0 }));
    g.setPair(1, 2);
    tickBeasts(g, PAIR_EGG_SEC + 1);
    expect(g.state.beasts.pair!.egg).not.toBeNull();
    const before = g.state.beasts.pair!.progressSec;
    tickBeasts(g, 1000);
    expect(g.state.beasts.pair!.progressSec).toBe(before);
    g.state.beasts.incubators[2] = null;
    tickBeasts(g, 1);
    expect(g.state.beasts.pair!.egg).toBeNull();
    expect(g.state.beasts.incubators.some((i) => i?.blood)).toBe(true);
  });

  it('a wild egg hatches with purity 20 to 50; purity adds up to a fifth', () => {
    const g = game();
    g.state.beasts.incubators[0] = { eggItem: 'egg_jadeRabbit', progressSec: 0 };
    tickBeasts(g, 700);
    const b = g.state.beasts.owned[0];
    expect(b.purity).toBeGreaterThanOrEqual(WILD_PURITY[0]);
    expect(b.purity).toBeLessThanOrEqual(WILD_PURITY[1]);
    const pure = beastModifiers(g.state, { ...b, purity: PURITY_MAX })[0].value;
    const thin = beastModifiers(g.state, { ...b, purity: 0 })[0].value;
    expect(pure / thin).toBeCloseTo(1.2, 1);
  });

  it('a parent’s gift passes to about half its young, and sometimes one hatches with its own', () => {
    const g = game();
    const gifted = beast(1, 'cloudFox', mature, 50, 'keenNose');
    let carried = 0;
    let fresh = 0;
    for (let i = 0; i < 400; i++) {
      if (youngBlood(g.state, gifted, beast(2, 'cloudFox', mature, 50)).gift === 'keenNose') carried++;
      if (youngBlood(g.state, beast(3, 'cloudFox'), beast(4, 'cloudFox')).gift) fresh++;
    }
    expect(carried / 400).toBeGreaterThan(0.4);
    expect(carried / 400).toBeLessThan(0.65);
    expect(fresh / 400).toBeGreaterThan(0.04);
    expect(fresh / 400).toBeLessThan(0.18);
    expect(beastModifiers(g.state, gifted).some((m) => m.key === BEAST_GIFTS[0].modifiers[0].key && m.value === BEAST_GIFTS[0].modifiers[0].value)).toBe(true);
  });

  it('an old save’s beasts are given purity 35 and no pair', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'jadeRabbit', 10)];
    const raw = JSON.parse(serialize(g.state));
    delete raw.beasts.owned[0].purity;
    delete raw.beasts.pair;
    raw.version = 141;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.beasts.owned[0].purity).toBe(35);
    expect(loaded.beasts.pair).toBeNull();
    expect(beastPurity({ uid: 9, species: 'jadeRabbit', xp: 0, bound: 0 })).toBe(35);
  });
});

describe('crosses between two kinds (roadmap stage 66)', () => {
  it('a cross may not quicken; one that takes hatches the first kind with the second blood, thinner, and a share of its gifts', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox', mature, 60), beast(2, 'jadeRabbit', mature, 60)];
    expect(pairBlocker(g.state, 1, 2)).toBeNull();
    expect(g.setPair(1, 2)).toBe(true);
    const take = CROSS_TAKE + CROSS_TAKE_PURITY * 0.6;
    expect(crossTake(g.state.beasts.owned[0], g.state.beasts.owned[1])).toBeCloseTo(take);
    // Year after year until one egg quickens; the failed years are said and lay nothing.
    let years = 0;
    while (g.state.beasts.pair!.laid === 0 && years < 40) {
      tickBeasts(g, PAIR_EGG_SEC + 1);
      years++;
    }
    expect(g.state.beasts.pair!.laid).toBe(1);
    if (years > 1) expect(g.state.log.some((l) => l.text.includes('did not quicken'))).toBe(true);
    const inc = g.state.beasts.incubators.find((i) => i !== null)!;
    expect(inc.eggItem).toBe('egg_cloudFox');
    expect(inc.blood!.cross).toBe('jadeRabbit');
    expect(inc.blood!.purity).toBeLessThanOrEqual(60 + 7 - CROSS_PURITY_COST);
    g.partPair();
    tickBeasts(g, 1e6);
    const young = g.state.beasts.owned.find((b) => b.uid >= 10)!;
    expect(young.species).toBe('cloudFox');
    expect(young.cross).toBe('jadeRabbit');
    const pure = { ...young, cross: undefined };
    const keys = (b: BeastInstance) => beastModifiers(g.state, b).length;
    expect(keys(young)).toBeGreaterThan(keys(pure));
  });

  it('over many years a cross takes about as often as it says (five seeds: one alone runs hot or cold)', () => {
    let laid = 0;
    for (const seed of [1, 2, 3, 4, 5]) {
      const g = game(seed);
      g.state.beasts.owned = [beast(1, 'cloudFox', mature, 40), beast(2, 'jadeRabbit', mature, 40)];
      g.setPair(1, 2);
      const p = g.state.beasts.pair!;
      for (let i = 0; i < 200; i++) {
        p.egg = null;
        g.state.beasts.incubators = g.state.beasts.incubators.map(() => null);
        // A whole year whatever the pace of waiting: one try a tick.
        p.progressSec = PAIR_EGG_SEC;
        tickBeasts(g, 1);
      }
      laid += p.laid;
    }
    const share = laid / 1000;
    expect(share).toBeGreaterThan(CROSS_TAKE + CROSS_TAKE_PURITY * 0.4 - 0.05);
    expect(share).toBeLessThan(CROSS_TAKE + CROSS_TAKE_PURITY * 0.4 + 0.05);
  });

  it('the preview is what hatches: kind, blood, purity range, and the second kind’s bonuses kept through a save', () => {
    const g = game();
    const x = beast(1, 'cloudFox', mature, 60);
    const y = beast(2, 'jadeRabbit', mature, 70);
    g.state.beasts.owned = [x, y];
    const p = breedPreview(x, y);
    expect(p.species).toBe('cloudFox');
    expect(p.cross).toBe('jadeRabbit');
    expect(p.take).toBeCloseTo(crossTake(x, y));
    expect(p.secondaryPerLevel.map((m) => m.key)).toEqual(BEAST_BY_ID.jadeRabbit.perLevel.map((m) => m.key));
    g.setPair(1, 2);
    let years = 0;
    while (g.state.beasts.pair!.laid === 0 && years++ < 40) tickBeasts(g, PAIR_EGG_SEC + 1);
    g.partPair();
    tickBeasts(g, 1e6);
    const young = g.state.beasts.owned.find((b) => b.uid >= 10)!;
    expect(young.species).toBe(p.species);
    expect(young.cross).toBe(p.cross);
    expect(young.purity!).toBeGreaterThanOrEqual(p.purity.low);
    expect(young.purity!).toBeLessThanOrEqual(p.purity.high);
    // What its rabbit blood adds is the preview's per-level share, scaled like everything it gives.
    const pure = beastModifiers(g.state, { ...young, cross: undefined });
    const crossed = beastModifiers(g.state, young);
    expect(crossed.length).toBe(pure.length + p.secondaryPerLevel.length);
    expect(p.secondaryPerLevel[0].value).toBeCloseTo(BEAST_BY_ID.jadeRabbit.perLevel[0].value * CROSS_SHARE, 3);
    expect(beastLevel(g.state, young)).toBeGreaterThanOrEqual(1);
    // Saved and loaded, it keeps its lineage.
    const loaded = upgradeRaw(JSON.parse(serialize(g.state)));
    expect(loaded.beasts.owned.find((b) => b.uid === young.uid)!.cross).toBe('jadeRabbit');
  });

  it('swapping parents flips the young’s kind in the preview, and swapping a pair in the pen keeps its year', () => {
    const g = game();
    const x = beast(1, 'cloudFox', mature, 60);
    const y = beast(2, 'jadeRabbit', mature, 60);
    g.state.beasts.owned = [x, y];
    expect(breedPreview(y, x).species).toBe('jadeRabbit');
    expect(breedPreview(y, x).cross).toBe('cloudFox');
    // A preview alone starts nothing.
    expect(g.state.beasts.pair).toBeNull();
    g.setPair(1, 2);
    tickBeasts(g, 1000);
    const progress = g.state.beasts.pair!.progressSec;
    g.swapPair();
    expect(g.state.beasts.pair!.a).toBe(2);
    expect(g.state.beasts.pair!.progressSec).toBe(progress);
  });

  it('a crossblood breeds as its own kind: the cross is not handed down', () => {
    const g = game();
    const crossed = { ...beast(1, 'cloudFox', mature, 60), cross: 'jadeRabbit' };
    const mate = beast(2, 'cloudFox', mature, 60);
    expect(breedPreview(crossed, mate).cross).toBeNull();
    expect(youngBlood(g.state, crossed, mate).cross).toBeUndefined();
  });
});

// Bloodline Ledger (Imprint Tree, stage 69). Since the passive rework it is a floor on a young's purity
// (docs/LEGACY-PASSIVE-REWORK.md 5.10) and writes nothing at death; a pairing an older save already
// carries still lays its first egg at once, once.
describe('the bloodline ledger', () => {
  it('no longer writes a pairing at death, and one an older save carries lays at once and a cross quickens', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox'), beast(2, 'jadeRabbit')];
    g.state.legacy.perks.bloodlineLedger = 1;
    g.state.legacy.carry = { life: { pairings: ['cloudFox+jadeRabbit'] }, picks: {}, active: {} };
    expect(nextCarry(g.state)?.active.ledger).toBeUndefined();
    g.state.legacy.carry = { life: {}, picks: {}, active: { ledger: { key: 'cloudFox+jadeRabbit' } } };
    // A cross that would never take on its own.
    g.state.beasts.owned = [beast(1, 'cloudFox', mature, 1), beast(2, 'jadeRabbit', mature, 1)];
    g.setPair(1, 2);
    tickBeasts(g, 1);
    expect(g.state.beasts.pair!.laid).toBe(1);
    expect(g.state.legacy.carry.active.ledger!.used).toBe(true);
    expect(g.state.legacy.carry.life.pairings).toEqual(['cloudFox+jadeRabbit']);
    // The second egg keeps the ordinary pace.
    tickBeasts(g, 1);
    expect(g.state.beasts.pair!.laid).toBe(1);
  });
});
