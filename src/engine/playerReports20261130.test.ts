import { describe, expect, it } from 'vitest';
import { KINGDOMS, THRONE_TAX_KILLS } from '../data/arcs';
import { CORE_PURITY, FEED_PURITY_CAP } from '../data/beasts';
import { Game } from './game';
import { createInitialState } from './state';
import { throneTaxPerDay } from './systems/arcs';
import { autoBuffStatus, autoBuffWhen, toggleAutoBuff } from './systems/autoBuffs';
import { beastLevelCap, beastPurity, feedBeast } from './systems/beasts';
import { addItem, itemCount } from './systems/inventory';
import { stonesPerKill } from './systems/map';
import { endLife } from './systems/legacy';

// Player reports from the Discord, 2026-11-30.

function game(realm = 5): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.save = () => {};
  g.state.created = true;
  g.state.player.realm = realm;
  return g;
}

describe('a throne’s tribute', () => {
  it('follows your realm as its crown’s price does (Chaim: 720T at Dao Emperor for a small tribute)', () => {
    const g = game(20);
    const k = KINGDOMS.find((x) => x.id === 'xisha')!;
    expect(throneTaxPerDay(g.state, k)).toBeGreaterThanOrEqual(Math.round(stonesPerKill(20) * THRONE_TAX_KILLS * 0.5));
    expect(throneTaxPerDay(g.state, k)).toBeGreaterThan(throneTaxPerDay(game(5).state, k));
  });
});

describe('keep up, beyond meditation', () => {
  it('takes a soul pill while nurturing the soul, and a tempering pill while tempering (Atyi, Summer Leon)', () => {
    expect(autoBuffWhen('still_soul_pill')).toBe('nurtureSoul');
    expect(autoBuffWhen('iron_marrow_pill')).toBe('temper');
    const g = game();
    addItem(g.state, 'still_soul_pill', 3);
    expect(toggleAutoBuff(g, 'still_soul_pill')).toBe(true);
    g.state.action = { type: 'meditate' };
    expect(autoBuffStatus(g, 'still_soul_pill').label).toBe('Waits for soul nurturing');
    g.state.action = { type: 'nurtureSoul' };
    expect(autoBuffStatus(g, 'still_soul_pill').kind).toBe('ready');
  });
});

describe('a beast at its taming limit', () => {
  it('still takes a beast core for its blood purity (JOLicorice)', () => {
    const g = game();
    const cap = beastLevelCap(g.state);
    g.state.beasts.owned = [{ uid: 1, species: 'jadeRabbit', xp: 1e12, bound: 0, purity: 40 }];
    expect(cap).toBeGreaterThan(0);
    addItem(g.state, 'beast_core_4', 10);
    const fed = feedBeast(g, 1, 'beast_core_4', 10);
    expect(fed).toBe(10);
    expect(beastPurity(g.state.beasts.owned[0])).toBeCloseTo(40 + CORE_PURITY.beast_core_4 * 10);
    expect(beastPurity(g.state.beasts.owned[0])).toBeLessThanOrEqual(FEED_PURITY_CAP);
    expect(g.state.beasts.owned[0].xp).toBe(1e12);
  });

  it('eats nothing once its purity is as high as feeding takes it and it is content', () => {
    const g = game();
    g.state.beasts.owned = [{ uid: 1, species: 'jadeRabbit', xp: 1e12, bound: 0, purity: FEED_PURITY_CAP, feeling: 100 }];
    addItem(g.state, 'beast_core_4', 5);
    expect(feedBeast(g, 1, 'beast_core_4', 5)).toBe(0);
    expect(itemCount(g.state, 'beast_core_4')).toBe(5);
  });
});

describe('Remembered Arts', () => {
  it('keeps the forging methods for forged bodies (Agralian)', () => {
    const g = new Game(createInitialState(4, 0), 'test');
    g.save = () => {};
    g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    g.state.legacy.perks.rememberedTechniques = 1;
    g.state.physique.learned = ['someForgingMethod'];
    endLife(g, 'voluntary');
    g.reincarnate();
    expect(g.state.physique.learned).toContain('someForgingMethod');
  });
});

describe('finding a recipe by what it makes does', () => {
  it('finds the Iron Marrow Pill by "temper" (Ava)', async () => {
    const { recipeMatches } = await import('../ui/recipeFind');
    const { SKILL_ACTIONS } = await import('../data/skills');
    const found = Object.values(SKILL_ACTIONS).filter((a) => a.skill === 'alchemy' && recipeMatches(a, 'temper')).map((a) => a.id);
    expect(found).toContain('brew_iron_marrow');
  });
});

describe('a locked treasure', () => {
  it('is never food for another (Legion)', async () => {
    const { rankingOf, RANKED_TREASURES } = await import('../data/treasures');
    const { canDevour, grantTreasure, toggleTreasureLock } = await import('./systems/treasures');
    const g = game();
    const ranking = rankingOf(RANKED_TREASURES[0]);
    const eaterDef = ranking.find((t) => t.rank === 18 && !t.artificial)!;
    const foodDef = ranking.find((t) => t.rank === eaterDef.rank + 1)!;
    const eater = grantTreasure(g, eaterDef.id, 0)!;
    const food = grantTreasure(g, foodDef.id, 0)!;
    eater.subdued = food.subdued = true;
    expect(canDevour(g.state, eater.uid, food.uid)).toBeNull();
    toggleTreasureLock(g, food.uid);
    expect(canDevour(g.state, eater.uid, food.uid)).toMatch(/locked/);
    toggleTreasureLock(g, food.uid);
    expect(canDevour(g.state, eater.uid, food.uid)).toBeNull();
  });
});

describe('favourites across lives', () => {
  it('keeps starred items and recipes, not a beast of the life that ended (Legion)', () => {
    const g = new Game(createInitialState(4, 0), 'test');
    g.save = () => {};
    g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    g.state.favourites = ['item:moon_grass', 'recipe:brew_iron_marrow', 'beast:3'];
    endLife(g, 'voluntary');
    g.reincarnate();
    expect(g.state.favourites).toEqual(['item:moon_grass', 'recipe:brew_iron_marrow']);
  });
});

describe('Regrowth with auto-replant', () => {
  it('works the fertiliser into a field that grew back by itself (TvStatic)', async () => {
    const { CROP_BY_ID } = await import('../data/farming');
    const { growthTarget, harvest } = await import('./systems/farming');
    const g = game();
    g.state.uniqueDao = { ...g.state.uniqueDao, id: 'myriadGrowth' }; // a quarter of harvests grow back
    g.state.farming.auto = true;
    addItem(g.state, 'forge_ash', 1000);
    const rice = CROP_BY_ID.spiritRice;
    let regrown = 0;
    for (let i = 0; i < 200; i++) {
      g.state.farming.plots[0] = { crop: rice.id, growthSec: growthTarget(rice), fertilized: false };
      harvest(g, 0);
      const plot = g.state.farming.plots[0];
      if (plot.crop) {
        regrown++;
        expect(plot.fertilizer).toBe('forge_ash');
      }
    }
    expect(regrown).toBeGreaterThan(0);
  });
});
