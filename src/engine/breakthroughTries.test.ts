import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { REALMS } from '../data/realms';
import { BREAKTHROUGH_PER_TRY, BREAKTHROUGH_TRY_CAP, breakthroughChance, failedTries, foundationGradeFor, gradeOutlook, pillsTaken } from './systems/cultivation';
import { ITEMS } from '../data/items';
import { luckyMedian, luckyRoll } from './systems/luck';
import { FOUNDATION_GRADES } from '../data/realms';

// A failed breakthrough steadies the next try at the same threshold, to a ceiling, and passing it
// starts the count again (MJ58 at the Foundation wall, 28% with nothing to show for each try).

function game(): Game {
  const g = new Game(createInitialState(81, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = 1;
  return g;
}

const tryAt = (realm: number, outcome: 'success' | 'failed') => ({ realm, chance: 0.3, outcome, age: 20 });

const earlier = (g: Game) => breakthroughChance(g, []).parts.find((p) => p.label.startsWith('Earlier attempts'))?.value;

describe('earlier attempts', () => {
  it('each failed try at the same threshold adds to the next, to a ceiling', () => {
    const g = game();
    g.state.player.realm = 2; // toward Core Formation, which keeps the usual steadying
    const base = breakthroughChance(g, []).chance;
    g.state.player.breakthroughLog = [tryAt(2, 'success'), tryAt(3, 'failed'), tryAt(3, 'failed')];
    expect(failedTries(g.state, 3)).toBe(2);
    expect(breakthroughChance(g, []).chance).toBeCloseTo(base + 2 * BREAKTHROUGH_PER_TRY, 5);
    g.state.player.breakthroughLog = Array.from({ length: 12 }, () => tryAt(3, 'failed'));
    expect(earlier(g)).toBe(BREAKTHROUGH_TRY_CAP);
  });

  // The pacing bot, three roots and no pill, began near 27% here and spent up to 110 minutes failing.
  it('the Foundation wall steadies faster, by its own numbers', () => {
    const g = game();
    const retry = REALMS[2].retry!;
    expect(retry.perTry).toBeGreaterThan(BREAKTHROUGH_PER_TRY);
    const base = breakthroughChance(g, []).chance;
    g.state.player.breakthroughLog = [tryAt(1, 'success'), tryAt(2, 'failed')];
    expect(breakthroughChance(g, []).chance).toBeCloseTo(base + retry.perTry, 5);
    g.state.player.breakthroughLog = Array.from({ length: 12 }, () => tryAt(2, 'failed'));
    expect(earlier(g)).toBe(retry.cap);
  });

  it('failing at Foundation never buys a better foundation', () => {
    const g = game();
    const first = gradeOutlook(g.state, breakthroughChance(g, []).chance)!;
    g.state.player.breakthroughLog = Array.from({ length: 12 }, () => tryAt(2, 'failed'));
    const preview = breakthroughChance(g, []);
    expect(preview.steadied).toBeGreaterThan(0.5);
    const after = gradeOutlook(g.state, preview.chance, preview.steadied)!;
    expect([after.likely, after.best]).toEqual([first.likely, first.best]);
  });

  it('what the tries steadied is measured below the ceiling, not past it', () => {
    const g = game();
    g.state.player.breakthroughLog = Array.from({ length: 12 }, () => tryAt(2, 'failed'));
    g.state.player.daoHeart = 100; // pushes the raw chance past 95%
    const without = (() => {
      const h = game();
      h.state.player.daoHeart = 100;
      return breakthroughChance(h, []).chance;
    })();
    const preview = breakthroughChance(g, []);
    expect(preview.chance).toBe(0.95);
    expect(preview.chance - preview.steadied).toBeCloseTo(without, 5);
  });

  it('counts only tries at this threshold since the last time you broke through', () => {
    const g = game();
    g.state.player.breakthroughLog = [tryAt(2, 'failed'), tryAt(2, 'success'), tryAt(3, 'failed')];
    expect(failedTries(g.state, 2)).toBe(0);
    expect(failedTries(g.state, 3)).toBe(1);
  });
});

describe('the grade a breakthrough would give (DavidWWolf)', () => {
  it('puts "likely" at the middle of your own luck’s rolls', () => {
    for (const luck of [10, 50, 90]) {
      const rng = { seed: luck * 7919 + 1 };
      const mid = luckyMedian(luck);
      let above = 0;
      for (let i = 0; i < 4000; i++) if (luckyRoll(rng, luck) > mid) above++;
      expect(above / 4000, `luck ${luck}`).toBeGreaterThan(0.45);
      expect(above / 4000, `luck ${luck}`).toBeLessThan(0.55);
    }
    // Good luck rolls higher in the middle than an even chance.
    expect(luckyMedian(90)).toBeGreaterThan(0.5);
  });

  it('never promises: the worst it could be is named, and every roll lands between worst and best', () => {
    const g = game();
    g.state.player.realm = 1;
    const chance = breakthroughChance(g, []).chance;
    const o = gradeOutlook(g.state, chance, 0, 90)!;
    const grades: string[] = FOUNDATION_GRADES.map((x) => x.name);
    const at = (name: string) => grades.indexOf(name);
    expect(at(o.worst)).toBeLessThanOrEqual(at(o.likely));
    expect(at(o.likely)).toBeLessThanOrEqual(at(o.best));
    for (const roll of [0, 0.25, 0.5, 0.75, 1]) {
      const got = FOUNDATION_GRADES.find((x) => x.id === foundationGradeFor(chance, roll, g.state.circulation.purity, g.state.circulation.flaws))!.name;
      expect(at(got)).toBeGreaterThanOrEqual(at(o.worst));
      expect(at(got)).toBeLessThanOrEqual(at(o.best));
    }
  });
});

describe('one grade of each pill (2026-11-16)', () => {
  it('counts and spends only the finest grade of a pill, and different pills still add up', () => {
    const g = game();
    const pills = Object.values(ITEMS).filter((i) => i.pill?.breakthroughBonus && i.pill.breakthroughRealm === undefined && !i.baseId);
    const [a, b] = pills;
    const high = `${a.id}_high`;
    const peak = `${a.id}_peak`;
    for (const id of [a.id, high, peak, b.id]) g.state.bank[id] = 3;
    const parts = breakthroughChance(g, [a.id, high, peak, b.id]).parts.map((p) => p.label);
    expect(parts).toContain(ITEMS[peak].name);
    expect(parts).toContain(b.name);
    expect(parts).not.toContain(ITEMS[high].name);
    expect(parts).not.toContain(a.name);
    expect(pillsTaken(g.state, [high, peak, a.id])).toEqual([peak]);
  });
});
