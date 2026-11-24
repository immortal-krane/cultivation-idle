import { describe, expect, it } from 'vitest';
import { NASCENT_TREASURES, devourWorth, lowestEdibleRank, rankingOf, RANKED_TREASURES, type TreasureDef } from '../data/treasures';
import { Game } from './game';
import { createInitialState } from './state';
import { canDevour, effectivePotency, findTreasure, grantTreasure, previewFeed, treasureDef } from './systems/treasures';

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
    expect(p.wasted[0].reason).toMatch(/attuned/i);
    expect(g.devourTreasures(fed.uid, [other.uid]).eaten).toBe(0);
    expect(findTreasure(g.state, other.uid)).toBeTruthy();
  });

  it('each is eaten exactly once, and a vanished one is skipped', () => {
    const g = game();
    const fed = own(g, eater);
    const a = own(g, meal).uid;
    const r = g.devourTreasures(fed.uid, [a, a, 99999]);
    expect(r.eaten).toBe(1);
    expect(r.kept).toBe(1);
    expect(r.duplicates).toBe(1);
  });

  it('finding 40: the preview refuses what the meal refuses (unsubdued eater, hand-made eater)', () => {
    const g = game();
    const fed = own(g, eater);
    fed.subdued = false;
    const food = own(g, meal);
    const p = previewFeed(g.state, fed.uid, [food.uid])!;
    expect(p.eaten).toHaveLength(0);
    expect(p.wasted[0].reason).toBe('Subdue it first.');
    expect(p.potencyTo).toBe(p.potencyFrom);
    expect(g.devourTreasures(fed.uid, [food.uid]).eaten).toBe(0);

    const g2 = game();
    const made = NASCENT_TREASURES[0];
    expect(made).toBeTruthy();
    {
      const hand = own(g2, made);
      const f2 = own(g2, meal);
      const p2 = previewFeed(g2.state, hand.uid, [f2.uid])!;
      expect(p2.eaten).toHaveLength(0);
      expect(p2.wasted[0].reason).toBe(canDevour(g2.state, hand.uid, f2.uid));
      expect(g2.devourTreasures(hand.uid, [f2.uid]).eaten).toBe(0);
    }
  });

  it('finding 41: a food listed twice is one meal in the preview, and a duplicate is not "kept"', () => {
    const g = game();
    const fed = own(g, eater);
    const food = own(g, meal);
    const before = effectivePotency(fed);
    const p = previewFeed(g.state, fed.uid, [food.uid, food.uid])!;
    expect(p.eaten).toHaveLength(1);
    expect(p.wasted).toEqual([{ uid: food.uid, reason: expect.stringMatching(/already eaten/i), duplicate: true }]);
    const r = g.devourTreasures(fed.uid, [food.uid, food.uid]);
    expect(r).toMatchObject({ eaten: 1, kept: 0, duplicates: 1 });
    expect(effectivePotency(findTreasure(g.state, fed.uid)!)).toBeCloseTo(p.potencyTo);
    expect(p.potencyTo).toBeGreaterThanOrEqual(before);
  });
});
