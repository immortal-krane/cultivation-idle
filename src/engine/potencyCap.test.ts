import { describe, expect, it } from 'vitest';
import { DEVOUR_POTENCY_STEP, IMMORTAL_RANKED, POTENCY_CAP, potencyCap, rankingOf, RANKED_TREASURES, TREASURE_BY_ID } from '../data/treasures';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { devour, effectivePotency, findTreasure, grantTreasure, previewFeed, treasureDef, treasureModifiers, uncappedPotency } from './systems/treasures';

// Treasure potency capped by group (players, 2026-11-21): a rank-24 treasure fed to rank 1 reached
// about 5.1 times its base, and ten slots stacked it.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  return g;
}
const own = (g: Game, id: string) => {
  const t = grantTreasure(g, id, 0)!;
  t.subdued = true;
  return t;
};

/** Feed a treasure up its whole Ranking, each meal a full one of its own calibre. */
function feedToTop(g: Game, startId: string): number {
  const eater = own(g, startId);
  let meals = 0;
  for (let guard = 0; guard < 500; guard++) {
    const d = treasureDef(findTreasure(g.state, eater.uid)!);
    if (d.rank === 1) break;
    const food = rankingOf(d).find((t) => t.rank === d.rank && !t.artificial)!;
    devour(g, eater.uid, own(g, food.id).uid);
    meals++;
  }
  return eater.uid;
}

describe('the rank-24 to rank-1 route', () => {
  it('reaches first place, but only as strong as the cap', () => {
    const g = game();
    const bottom = RANKED_TREASURES.reduce((a, b) => (b.rank > a.rank ? b : a));
    const uid = feedToTop(g, bottom.id);
    const t = findTreasure(g.state, uid)!;
    expect(treasureDef(t).rank).toBe(1);
    // Before the cap: base 100 times (1 + meals x 0.06), about 5x.
    // Before the cap: 3x (fed its own element) to 5x (any element) its base.
    expect(uncappedPotency(t) / treasureDef(t).potency).toBeGreaterThan(3);
    expect(effectivePotency(t)).toBe(POTENCY_CAP.heaven);
    // Its numbers are its first place's own, not five times them.
    const base = treasureDef(t).modifiers;
    treasureModifiers(t).forEach((m, i) => expect(m.value).toBeCloseTo(base[i].value, 0));
  });

  it('a lesser treasure still grows toward the cap by feeding', () => {
    const g = game();
    const r5 = RANKED_TREASURES.find((t) => t.rank === 5)!;
    const t = own(g, r5.id);
    t.devoured = 3;
    expect(effectivePotency(t)).toBeCloseTo(r5.potency * (1 + 3 * DEVOUR_POTENCY_STEP));
    t.devoured = 50;
    expect(effectivePotency(t)).toBe(POTENCY_CAP.heaven);
  });

  it('the Immortal Ranking tops out at 200, about 1.5 times its first place', () => {
    const top = IMMORTAL_RANKED.find((t) => t.rank === 1)!;
    expect(potencyCap(top)).toBe(POTENCY_CAP.immortal);
    const g = game();
    const t = own(g, top.id);
    t.devoured = 1000;
    expect(effectivePotency(t)).toBe(200);
  });

  it('no treasure is capped below its own base, and one made by hand does not grow', () => {
    for (const d of Object.values(TREASURE_BY_ID)) expect(potencyCap(d)).toBeGreaterThanOrEqual(d.potency);
    const hand = Object.values(TREASURE_BY_ID).find((d) => d.artificial)!;
    expect(potencyCap(hand)).toBe(hand.potency);
  });

  it('the feed preview says what falls past the cap', () => {
    const g = game();
    const top = RANKED_TREASURES.find((t) => t.rank === 2)!;
    const eater = own(g, top.id);
    eater.devoured = 40;
    const food = own(g, RANKED_TREASURES.find((t) => t.rank === 3)!.id);
    const p = previewFeed(g.state, eater.uid, [food.uid])!;
    expect(p.cap).toBe(100);
    expect(p.potencyTo).toBeLessThanOrEqual(100);
    expect(p.pastCap).toBeGreaterThan(0);
  });
});

describe('saves', () => {
  it('a save with a heavily fed treasure keeps it, its rank and what it ate', () => {
    const g = game();
    const t = own(g, RANKED_TREASURES.find((x) => x.rank === 1)!.id);
    t.devoured = 69;
    const back = deserialize(serialize(g.state));
    const again = back.treasures.owned.find((x) => x.uid === t.uid)!;
    expect(again.devoured).toBe(69);
    expect(again.defId).toBe(t.defId);
    expect(effectivePotency(again)).toBe(100);
  });
});
