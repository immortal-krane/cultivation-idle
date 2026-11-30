import { describe, expect, it } from 'vitest';
import { beastXpForLevel, BEAST_GIFTS, PAIR_EGG_SEC, PAIR_MIN_LEVEL, PURITY_MAX, WILD_PURITY } from '../data/beasts';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type BeastInstance } from './state';
import { beastModifiers, beastPurity, bindBlocker, inPair, pairBlocker, tickBeasts, youngBlood } from './systems/beasts';

// Roadmap stage 56, Release 1: pairs, eggs and young (docs/STAGE-56-BEASTS-PLAN.md).

function game(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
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
    expect(pairBlocker(g.state, 1, 3)).toMatch(/one kind/);
    expect(pairBlocker(g.state, 1, 4)).toMatch(/Mature/);
    expect(pairBlocker(g.state, 1, 1)).toMatch(/itself/);
    expect(g.setPair(1, 2)).toBe(true);
    expect(g.state.beasts.companions[0]).toBeNull();
    expect(inPair(g.state, 2)).toBe(true);
    expect(bindBlocker(g.state, 2)).toMatch(/breeding/);
    g.setCompanion(0, 1);
    expect(g.state.beasts.companions[0]).toBeNull();
  });

  it('lays one egg a year into a free incubator, which hatches a young with its parents’ blood', () => {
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
    tickBeasts(g, 1800);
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
