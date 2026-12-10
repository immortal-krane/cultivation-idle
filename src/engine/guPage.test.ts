import { describe, expect, it } from 'vitest';
import { GU_BY_ID, GU_LIST, GU_MAX_GRADE, KILLER_MOVES, STARVE_DAYS } from '../data/gu';
import { ITEMS } from '../data/items';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { activeKillerMoves, dailyUpkeep, guFoodAfter, hungriestGu, refineBlocker, tickGu, upwardBlocker, used } from './systems/gu';
import { atUnity } from './systems/daoAbilities';
import { MAX_DAO_LEVEL } from '../data/daos';

// The Gu pass: Immortal Gu, refining upward, killer moves, dormant hunger and the food warning.

function game(realm = 6): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  g.state.skills.beastTaming.xp = 1e12;
  g.state.spiritStones = 1e18;
  return g;
}

function hold(g: Game, id: string) {
  g.state.gu.held.push({ uid: g.state.gu.nextUid++, defId: id, hungryDays: 0, fedTotal: 0, refinedAt: 0, grade: 0 });
}

describe('Immortal Gu', () => {
  it('ranks 6 to 9, each asking an immortal realm, and every cost and meal something that exists', () => {
    for (const r of [6, 7, 8, 9]) expect(GU_LIST.filter((g) => g.rank === r).length, `rank ${r}`).toBeGreaterThanOrEqual(2);
    for (const def of GU_LIST) {
      expect(ITEMS[def.upkeep.itemId], def.id).toBeDefined();
      for (const i of def.refineInputs) expect(ITEMS[i.itemId], `${def.id} ${i.itemId}`).toBeDefined();
      if (def.rank >= 6) expect(def.realmReq, def.id).toBeGreaterThanOrEqual(9);
    }
    const g = game(8);
    expect(refineBlocker(g.state, 'bloodSeaGu')).toMatch(/immortal Gu/);
  });
});

describe('hunger', () => {
  it('says a Gu has gone dormant once, not every in-game day it stays so', () => {
    const g = game();
    hold(g, 'moonlightGu');
    g.state.bank.spirit_grass = 0;
    g.state.gu.lastFedDay = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
    const dormantLines = () => g.state.log.filter((l) => l.text.includes('gone dormant')).length;
    for (let day = 0; day < 20; day++) {
      g.state.time.worldSec += DAY_REAL_SEC;
      tickGu(g);
    }
    expect(dormantLines()).toBe(1);
  });

  it('an unfed Gu goes dormant and wakes when fed; it dies only after a whole real day unfed', () => {
    expect(STARVE_DAYS * DAY_REAL_SEC).toBe(24 * 3600);
    const g = game();
    hold(g, 'moonlightGu');
    g.state.bank.spirit_grass = 0;
    g.state.gu.lastFedDay = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
    g.state.time.worldSec += DAY_REAL_SEC * 5;
    tickGu(g);
    expect(g.state.gu.held).toHaveLength(1);
    expect(g.state.gu.held[0].hungryDays).toBe(5);
    g.invalidate();
    const dormant = g.mods().attackPct;
    g.state.gu.held[0].hungryDays = 0;
    g.invalidate();
    expect(g.mods().attackPct).toBeGreaterThan(dormant);
    g.state.gu.held[0].hungryDays = 5;
    g.state.bank.spirit_grass = 100;
    g.state.time.worldSec += DAY_REAL_SEC;
    tickGu(g);
    expect(g.state.gu.held[0].hungryDays).toBe(0);
    g.state.bank.spirit_grass = 0;
    g.state.time.worldSec += DAY_REAL_SEC * (STARVE_DAYS + 1);
    tickGu(g);
    expect(g.state.gu.held).toHaveLength(0);
  });

  it('the page warns of a death only when the day would bring one: not at Unity', () => {
    // Foundations audit, 8 Dec 2026: the countdown said "dies" while The Queen kept the Gu alive.
    const starve = (unity: boolean) => {
      const g = game();
      if (unity) {
        g.state.daos.gu.level = MAX_DAO_LEVEL;
        g.state.legacy.daoBuild.utility = ['gu'];
        expect(atUnity(g.state, 'gu')).toBe(true);
      }
      hold(g, 'moonlightGu');
      g.state.bank.spirit_grass = 0;
      g.state.gu.lastFedDay = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
      g.state.time.worldSec += DAY_REAL_SEC * (STARVE_DAYS - 1);
      tickGu(g);
      const warned = hungriestGu(g.state);
      g.state.time.worldSec += DAY_REAL_SEC;
      tickGu(g);
      return { warned, alive: g.state.gu.held.length === 1 };
    };
    const plain = starve(false);
    expect(plain.warned).toMatchObject({ days: 1, canDie: true });
    expect(plain.alive).toBe(false);
    const queen = starve(true);
    expect(queen.warned?.canDie).toBe(false);
    expect(queen.alive).toBe(true);
  });

  it('a batch that spends what your Gu eat says how much food it leaves them', () => {
    // Foundations audit, 8 Dec 2026: Spirit Grass is a pill's and a Moonlight Gu's at once.
    const g = game();
    hold(g, 'moonlightGu');
    const eats = GU_BY_ID.moonlightGu.upkeep.itemId;
    const perDay = dailyUpkeep(g.state).find((b) => b.itemId === eats)!.qty;
    g.state.bank[eats] = perDay * 10;
    expect(guFoodAfter(g.state, eats, perDay * 4)).toEqual({ perDay, days: 6 });
    expect(guFoodAfter(g.state, eats, perDay * 99)).toEqual({ perDay, days: 0 });
    expect(guFoodAfter(g.state, 'copper_ore', 5)).toBeNull();
  });

  it('warns once when food runs under an hour, before anything goes dormant', () => {
    const g = game();
    hold(g, 'moonlightGu');
    g.state.bank.spirit_grass = 2 * 20;
    g.state.gu.lastFedDay = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
    g.state.time.worldSec += DAY_REAL_SEC * 6;
    tickGu(g);
    expect(g.state.log.some((l) => l.text.includes('less than an hour of food'))).toBe(true);
    expect(g.state.gu.held[0].hungryDays).toBe(0);
  });
});

describe('refining upward', () => {
  it('a rank heavier and half again as strong, twice at most', () => {
    const g = game();
    hold(g, 'moonlightGu');
    const inst = g.state.gu.held[0];
    for (const i of GU_BY_ID.moonlightGu.refineInputs) g.state.bank[i.itemId] = 1000;
    g.invalidate();
    const withGu = g.mods().attackPct;
    const own = GU_BY_ID.moonlightGu.modifiers.find((m) => m.key === 'attackPct')!.value;
    const before = used(g.state);
    expect(g.refineGuUpward(inst.uid)).toBe(true);
    g.invalidate();
    expect(used(g.state)).toBe(before + 1);
    expect(g.mods().attackPct).toBeCloseTo(withGu + own * 0.5, 5);
    g.refineGuUpward(inst.uid);
    expect(inst.grade).toBe(GU_MAX_GRADE);
    expect(upwardBlocker(g.state, inst.uid)).toMatch(/as far upward/);
  });
});

describe('killer moves', () => {
  it('come from Gu held together and awake, and name only Gu that exist', () => {
    for (const k of KILLER_MOVES) for (const id of k.gu) expect(GU_BY_ID[id], `${k.id} ${id}`).toBeDefined();
    const g = game();
    hold(g, 'moonlightGu');
    expect(activeKillerMoves(g.state)).toHaveLength(0);
    hold(g, 'liquorwormGu');
    expect(activeKillerMoves(g.state).map((k) => k.id)).toEqual(['drunkenMoon']);
    g.state.gu.held[1].hungryDays = 1;
    expect(activeKillerMoves(g.state)).toHaveLength(0);
  });
});

describe('a save from before', () => {
  it('holds its Gu at their first grade', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 43;
    raw.gu = { held: [{ uid: 1, defId: 'moonlightGu', hungryDays: 0, fedTotal: 3, refinedAt: 0 }], nextUid: 2, lastFedDay: 5, refined: 1, starved: 0 };
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.gu.held[0].grade).toBe(0);
    expect(up.gu.warnedDay).toBe(-1);
  });
});
