import { describe, expect, it } from 'vitest';
import { devourWorth, lowestEdibleRank, rankingOf, RANKED_TREASURES, type TreasureDef } from '../data/treasures';
import { Game } from './game';
import { createInitialState } from './state';
import { effectivePotency, findTreasure, grantTreasure, previewFeed, treasureDef } from './systems/treasures';

// Feeding several treasures at once, with the meal shown first (a player, 2026-11-21).

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  return g;
}
function own(g: Game, def: TreasureDef) {
  const inst = grantTreasure(g, def.id, 0)!;
  inst.subdued = true;
  return inst;
}

const ranking = rankingOf(RANKED_TREASURES[0]);
const eater = ranking.find((t) => t.rank === 18 && !t.artificial)!;
const meal = ranking.find((t) => t.rank === eater.rank + 1)!;

describe('feeding several', () => {
  it('the preview matches what feeding does, and nothing is spent by it', () => {
    const g = game();
    const fed = own(g, eater);
    const foods = [own(g, meal), own(g, meal), own(g, meal), own(g, meal), own(g, meal), own(g, meal)].map((t) => t.uid);
    const before = g.state.treasures.owned.length;
    const p = previewFeed(g.state, fed.uid, foods)!;
    expect(g.state.treasures.owned.length).toBe(before);
    const r = g.devourTreasures(fed.uid, foods);
    expect(r.eaten).toBe(p.eaten.length);
    const after = findTreasure(g.state, fed.uid)!;
    expect(treasureDef(after).rank).toBe(p.rankTo);
    expect(after.devourPoints).toBeCloseTo(p.pointsTo);
    expect(effectivePotency(after)).toBeCloseTo(p.potencyTo);
  });

  it('food worth less once it has climbed is said beforehand', () => {
    const g = game();
    const fed = own(g, eater);
    // Enough meals to climb, then something only just edible at its old rank.
    const edge = ranking.find((t) => t.rank === lowestEdibleRank(eater.rank) && devourWorth(eater, t) > 0)!;
    const meals: number[] = [];
    while (true) {
      const p = previewFeed(g.state, fed.uid, meals)!;
      if (p.rankTo < eater.rank) break;
      meals.push(own(g, meal).uid);
    }
    const last = own(g, edge).uid;
    const p = previewFeed(g.state, fed.uid, [...meals, last])!;
    const flagged = [...p.wasted.map((w) => w.uid), ...p.cheapened.map((c) => c.uid)];
    expect(flagged).toContain(last);
  });

  it('an attuned treasure is protected, even ticked', () => {
    const g = game();
    const fed = own(g, eater);
    const other = own(g, meal);
    g.state.treasures.attuned[0] = other.uid;
    const p = previewFeed(g.state, fed.uid, [other.uid])!;
    expect(p.eaten).toHaveLength(0);
    expect(p.wasted[0].reason).toMatch(/protected/i);
    expect(g.devourTreasures(fed.uid, [other.uid]).eaten).toBe(0);
    expect(findTreasure(g.state, other.uid)).toBeTruthy();
  });

  it('each is eaten exactly once, and a vanished one is skipped', () => {
    const g = game();
    const fed = own(g, eater);
    const a = own(g, meal).uid;
    const r = g.devourTreasures(fed.uid, [a, a, 99999]);
    expect(r.eaten).toBe(1);
    expect(r.kept).toBe(2);
  });
});
