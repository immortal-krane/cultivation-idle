import { describe, expect, it } from 'vitest';
import {
  BEAST_SPECIES,
  beastXpForLevel,
  EVOLUTIONS,
  EVOLVE_CORES,
  EVOLVE_LEVEL,
  EVOLVED_BONUS,
  evolveCore,
  FEED_PURITY_CAP,
  PEN_FEELING_FLOOR,
  STARVE_SEC,
} from '../data/beasts';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type BeastInstance } from './state';
import { addItem } from './systems/inventory';
import { beastFeeling, beastModifiers, beastName, canEvolve, companionPower, evolveNeeds, feelingOf, feelingWhy, onCompanionLoss, tickBeasts } from './systems/beasts';

// Roadmap stage 56, Release 2: evolution and how a beast feels (docs/STAGE-56-BEASTS-PLAN.md).

function game(): Game {
  const g = new Game(createInitialState(11, 0), 'test');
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
  g.state.player.realm = 8;
  g.state.beasts.nextUid = 10;
  return g;
}

const sovereign = beastXpForLevel(EVOLVE_LEVEL);
const beast = (uid: number, species: string, extra: Partial<BeastInstance> = {}): BeastInstance => ({ uid, species, xp: sovereign, bound: 0, purity: 60, ...extra });

describe('evolution', () => {
  it('every kind has an evolved form of its own name', () => {
    for (const b of BEAST_SPECIES) {
      expect(EVOLUTIONS[b.id], b.id).toBeDefined();
      expect(EVOLUTIONS[b.id].name).not.toBe(b.name);
    }
  });

  it('asks level, purity, your realm and cores, then makes it stronger for good', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox', { purity: 59 })];
    const b = g.state.beasts.owned[0];
    expect(canEvolve(g.state, b)).toBe(false);
    expect(evolveNeeds(g.state, b).filter((n) => !n.met).map((n) => n.label).join()).toMatch(/purity.*cores|cores.*purity|purity/i);
    // What raises it, from where it stands (idle audit, Phase 3 row 5): one point short.
    b.purity = 35;
    const purity = evolveNeeds(g.state, b).find((n) => n.label.startsWith('Blood purity'))!.label;
    expect(purity).toMatch(/^Blood purity 60 \(now 35: feed it 17 .+, or 50 .+\)$/);
    b.purity = 60;
    expect(evolveNeeds(g.state, b).find((n) => n.label.startsWith('Blood purity'))!.label).toBe('Blood purity 60');
    addItem(g.state, evolveCore(8), EVOLVE_CORES);
    const before = { mod: beastModifiers(g.state, b)[0].value, power: companionPower(g.state, b) };
    expect(canEvolve(g.state, b)).toBe(true);
    expect(g.evolveBeast(1)).toBe(true);
    expect(b.form).toBe(1);
    expect(beastName(b)).toBe(EVOLUTIONS.cloudFox.name);
    expect(beastModifiers(g.state, b)[0].value / before.mod).toBeCloseTo(EVOLVED_BONUS, 1);
    expect(companionPower(g.state, b)).toBeGreaterThan(before.power);
    expect(evolveNeeds(g.state, b)).toEqual([]);
    expect(g.evolveBeast(1)).toBe(false);
  });

  it('beast cores raise purity, but feeding stops at its cap', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox', { purity: 74.9, xp: 0 })];
    addItem(g.state, 'beast_core_4', 5);
    g.feedBeast(1, 'beast_core_4', 5);
    expect(g.state.beasts.owned[0].purity).toBe(FEED_PURITY_CAP);
  });

  it('beast cores raise purity for a beast already at its taming limit', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox', { purity: 35, xp: 1e18 })];
    addItem(g.state, 'beast_core_4', 3);
    const xp = g.state.beasts.owned[0].xp;
    g.feedBeast(1, 'beast_core_4', 3);
    expect(g.state.beasts.owned[0].purity).toBeGreaterThan(35);
    expect(g.state.beasts.owned[0].xp).toBe(xp);
  });
});

describe('how a beast feels', () => {
  it('warms at your side, cools in the pen but never under Wary, and sours when hungry', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox', { feeling: 50, fedAt: 0 }), beast(2, 'cloudFox', { feeling: 50, fedAt: 0 })];
    g.state.beasts.companions = [1, null, null, null];
    tickBeasts(g, 3600 * 24);
    const [side, pen] = g.state.beasts.owned;
    expect(beastFeeling(side)).toBeGreaterThan(55);
    expect(beastFeeling(pen)).toBeLessThan(50);
    tickBeasts(g, 3600 * 24 * 30);
    expect(beastFeeling(pen)).toBe(PEN_FEELING_FLOOR);
    expect(feelingOf(pen).name).toBe('Wary');
    g.state.time.worldSec = STARVE_SEC + 3600;
    side.fedAt = 0;
    const was = beastFeeling(side);
    tickBeasts(g, 3600 * 10);
    expect(beastFeeling(side)).toBeLessThan(was);
    expect(feelingWhy(g.state, side)).toMatch(/Hungry/);
  });

  it('a lost fight shakes the beasts at your side, and a resentful one still strikes, for less', () => {
    const g = game();
    g.state.beasts.owned = [beast(1, 'cloudFox', { feeling: 50 })];
    g.state.beasts.companions = [1, null, null, null];
    const content = companionPower(g.state, g.state.beasts.owned[0]);
    onCompanionLoss(g);
    expect(beastFeeling(g.state.beasts.owned[0])).toBe(47);
    expect(feelingWhy(g.state, g.state.beasts.owned[0])).toMatch(/Shaken/);
    g.state.beasts.owned[0].feeling = 5;
    expect(feelingOf(g.state.beasts.owned[0]).name).toBe('Resentful');
    const resentful = companionPower(g.state, g.state.beasts.owned[0]);
    expect(resentful).toBeGreaterThan(0);
    expect(resentful).toBeLessThan(content);
  });

  it('an old save’s beasts are Content, first form, and fed now', () => {
    const g = game();
    g.state.time.worldSec = 5000;
    g.state.beasts.owned = [{ uid: 1, species: 'jadeRabbit', xp: 10, bound: 0, purity: 35 }];
    const raw = JSON.parse(serialize(g.state));
    raw.version = 142;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.beasts.owned[0]).toMatchObject({ form: 0, feeling: 50, fedAt: 5000 });
  });
});
