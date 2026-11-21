import { describe, expect, it } from 'vitest';
import { DEVOUR_POTENCY_STEP, devourWorth, rankingOf, RANKED_TREASURES, WEAK_DEVOUR_WORTH, type TreasureDef } from '../data/treasures';
import { Game } from './game';
import { createInitialState } from './state';
import { devour, effectivePotency, grantTreasure } from './systems/treasures';

// Laughterer, 2026-11-18: a treasure's potency grew by every treasure it ate, however little it was
// worth, so thirty scraps at 0.1 each grew it thirty times where they moved it one place up.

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

describe('a treasure\'s potency from feeding', () => {
  // A mid-Ranking treasure, and food far beneath it that is worth only a scrap.
  const ranking = rankingOf(RANKED_TREASURES[0]);
  const eater = ranking.find((t) => t.rank === 18 && !t.artificial)!;
  const scrap = ranking.find((t) => devourWorth(eater, t) === WEAK_DEVOUR_WORTH)!;
  const meal = ranking.find((t) => t.rank === eater.rank + 1 && t.element !== eater.element)!;

  it('grows by what each meal is worth, so scraps grow it no faster than they move it', () => {
    const g = game();
    const fed = own(g, eater);
    for (let i = 0; i < 10; i++) devour(g, fed.uid, own(g, scrap).uid);
    // Ten scraps at a tenth each are one meal's worth of growth, not ten.
    expect(fed.devoured).toBeCloseTo(10 * WEAK_DEVOUR_WORTH);
    expect(effectivePotency(fed)).toBeCloseTo(eater.potency * (1 + WEAK_DEVOUR_WORTH * 10 * DEVOUR_POTENCY_STEP));
  });

  it('gives a full meal its full growth, and nothing more for a richer one', () => {
    const g = game();
    const fed = own(g, eater);
    devour(g, fed.uid, own(g, meal).uid);
    expect(devourWorth(eater, meal)).toBeGreaterThanOrEqual(0.5);
    expect(fed.devoured).toBeCloseTo(Math.min(1, devourWorth(eater, meal)));
  });

  it('makes the same climb worth the same, fed scraps or fed meals', () => {
    // Moving a place takes the same worth either way, so the potency it grows on the way is the same.
    const a = game();
    const scraps = own(a, eater);
    while (rankingOf(eater).find((t) => t.id === scraps.defId)!.rank === eater.rank) devour(a, scraps.uid, own(a, scrap).uid);
    const b = game();
    const meals = own(b, eater);
    while (rankingOf(eater).find((t) => t.id === meals.defId)!.rank === eater.rank) devour(b, meals.uid, own(b, meal).uid);
    expect(scraps.devoured).toBeLessThanOrEqual(meals.devoured + 1e-9);
  });

  it('keeps what a treasure already grew before the change', () => {
    const g = game();
    const old = own(g, eater);
    old.devoured = 13;
    expect(effectivePotency(old)).toBeCloseTo(eater.potency * (1 + 13 * DEVOUR_POTENCY_STEP));
  });
});
