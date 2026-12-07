// The progression rework's extra cases (docs/PROGRESSION_REWORK.md, "The extra cases"): luck that
// counts between its steps and says when it is past the cap, ship goods that keep up with your realm,
// and profession XP at level 120 that becomes insight.
import { describe, expect, it } from 'vitest';
import { ALL_DAO_ORDER, MAX_DAO_LEVEL, daoOpen } from '../data/daos';
import { professionCap } from '../data/skills';
import { Game } from './game';
import { createInitialState } from './state';
import { luckDraws, luckOverCap, luckyMedian, luckyRoll } from './systems/luck';
import { EXPEDITION_GOODS_LEVEL_MAX, expeditionGoodsLevel } from './systems/expeditions';
import { gainSkillXp, MASTERED_XP_INSIGHT } from './systems/skills';
import { xpForLevel, MAX_LEVEL } from './xp';
import { lawSurplus } from './systems/daoLaws';
import { nextFloat } from './rng';

function game(): Game {
  const g = new Game(createInitialState(1, 0), 'test');
  g.save = () => {};
  g.createCharacter({ name: 'Tester', root: { grade: 'heavenly', elements: [{ element: 'wood', purity: 80 }] } as never, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.save = () => {};
  return g;
}

describe('luck counts between its steps', () => {
  it('every point past 50 moves the middle of a roll, and the steps land where they did', () => {
    let last = luckyMedian(50);
    for (let l = 51; l <= 150; l++) {
      expect(luckyMedian(l)).toBeGreaterThan(last);
      last = luckyMedian(l);
    }
    expect(luckyMedian(75)).toBeCloseTo(Math.pow(0.5, 1 / 2));
    expect(luckyMedian(100)).toBeCloseTo(Math.pow(0.5, 1 / 3));
    expect(luckDraws(62.5)).toBe(1.5);
  });

  it('a roll at a whole step is exactly the old best-of-n, and the fraction spends no extra numbers', () => {
    const r100 = luckyRoll({ seed: 12345 }, 100);
    const c = { seed: 12345 };
    expect(r100).toBe(Math.max(nextFloat(c), nextFloat(c), nextFloat(c)));
    // 99 luck is 2.96 draws: two numbers are taken, as before, and the result bent to the rest.
    const d = { seed: 777 };
    const r99 = luckyRoll(d, 99);
    const e = { seed: 777 };
    const best2 = Math.max(nextFloat(e), nextFloat(e));
    expect(d).toEqual(e);
    expect(r99).toBeGreaterThanOrEqual(best2);
  });

  it('past the cap the page can say how much does nothing', () => {
    const g = game();
    g.state.player.luck = 140;
    g.state.daily.fortune = 0;
    g.invalidate();
    const over = luckOverCap(g.state, g.mods());
    expect(over).toBe(Math.max(0, 140 + g.mods().luckFlat - 150));
  });
});

describe('ships bring back goods of your realm', () => {
  it('the world step early on, then 20 under your profession ceiling, to 100', () => {
    expect(expeditionGoodsLevel(2, 0)).toBe(40);
    expect(expeditionGoodsLevel(3, 2)).toBe(60);
    expect(expeditionGoodsLevel(3, 9)).toBe(professionCap(9) - 20);
    expect(expeditionGoodsLevel(4, 40)).toBe(EXPEDITION_GOODS_LEVEL_MAX);
  });
});

describe('profession XP at level 120', () => {
  it('becomes insight, raised by insight bonuses, and the level XP stops piling up', () => {
    const g = game();
    const s = g.state;
    s.player.realm = 20;
    for (const id of ALL_DAO_ORDER) if (s.daos[id] && daoOpen(s.player.realm, id)) Object.assign(s.daos[id], { level: MAX_DAO_LEVEL, percent: 0 });
    s.skills.alchemy.xp = xpForLevel(MAX_LEVEL);
    g.invalidate();
    gainSkillXp(g, 'alchemy', 250_000);
    expect(s.skills.alchemy.xp).toBe(xpForLevel(MAX_LEVEL));
    expect(lawSurplus(s)).toBeCloseTo(250_000 * MASTERED_XP_INSIGHT * (1 + g.mods().insightPct / 100), 0);
  });

  it('below 120 it is XP as ever', () => {
    const g = game();
    const before = g.state.skills.alchemy.xp;
    gainSkillXp(g, 'alchemy', 100);
    expect(g.state.skills.alchemy.xp).toBeGreaterThan(before);
  });
});
