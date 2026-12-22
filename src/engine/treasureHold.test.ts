import { describe, expect, it } from 'vitest';
import { DEVOURS_PER_RANK, devourWorth, rankingOf, RANKED_TREASURES, type TreasureDef } from '../data/treasures';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { addItem, itemCount } from './systems/inventory';
import { dailyTemperBlocker, devour, effectivePotency, grantTreasure, previewFeed, temperBlocker, temperCost, tickDailyTemper } from './systems/treasures';

// The owner's list of 2026-12-22: a treasure may be told to keep its rank, and one treasure may be
// tempered every day without a press.

const ranking = rankingOf(RANKED_TREASURES[0]);
const eater = ranking.find((t) => t.rank === 18 && !t.artificial)!;
const meal = ranking.find((t) => t.rank === eater.rank + 1)!;

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  g.state.spiritStones = 1e9;
  return g;
}
function own(g: Game, def: TreasureDef) {
  const inst = grantTreasure(g, def.id, 0)!;
  inst.subdued = true;
  return inst;
}

describe('holding a rank', () => {
  it('a held treasure eats and grows without climbing, and climbs once it is let go', () => {
    const g = game();
    const t = own(g, eater);
    g.toggleTreasureHold(t.uid);
    const meals = Math.ceil(DEVOURS_PER_RANK / devourWorth(eater, meal)) + 2;
    const before = effectivePotency(t);
    const food = Array.from({ length: meals }, () => own(g, meal).uid);
    const preview = previewFeed(g.state, t.uid, food)!;
    expect(preview.rankTo, 'the preview knows').toBe(eater.rank);
    for (const uid of food) devour(g, t.uid, uid);
    expect(t.defId).toBe(eater.id);
    expect(t.devourPoints, 'nothing stored past a full bar').toBe(DEVOURS_PER_RANK);
    expect(preview.pointsTo).toBe(t.devourPoints);
    expect(effectivePotency(t)).toBeGreaterThan(before);
    expect(temperBlocker(g.state, t.uid)).toMatch(/holding it at this rank/);
    expect(deserialize(serialize(g.state)).treasures.owned.find((o) => o.uid === t.uid)?.hold, 'kept by the save').toBe(true);
    g.toggleTreasureHold(t.uid);
    devour(g, t.uid, own(g, meal).uid);
    expect(t.defId).not.toBe(eater.id);
  });
});

describe('tempering every day', () => {
  it('tempers once a day, keeps the cores asked for, and leaves the climb to the player', () => {
    const g = game();
    const s = g.state;
    const t = own(g, eater);
    const cost = temperCost(s, t);
    addItem(s, cost.core, cost.cores * 20);
    tickDailyTemper(g);
    expect(t.devourPoints, 'off until asked for').toBe(0);
    g.setDailyTemper(t.uid, cost.cores * 18);
    for (let day = 0; day < 4; day++) {
      tickDailyTemper(g);
      tickDailyTemper(g);
      s.time.worldSec += DAY_REAL_SEC;
    }
    expect(itemCount(s, cost.core), 'the kept cores stay').toBe(cost.cores * 18);
    expect(dailyTemperBlocker(s)).toMatch(/^Keeping/);
    g.setDailyTemper(t.uid, 0);
    for (let day = 0; day < 20; day++) {
      tickDailyTemper(g);
      s.time.worldSec += DAY_REAL_SEC;
    }
    expect(t.defId, 'never climbs by itself').toBe(eater.id);
    expect(dailyTemperBlocker(s)).toMatch(/left to you/);
    expect(g.temperTreasure(t.uid)?.climbed).toBe(true);
  });

  it('stops when the treasure is gone', () => {
    const g = game();
    const t = own(g, eater);
    g.setDailyTemper(t.uid, 0);
    g.state.treasures.owned = [];
    tickDailyTemper(g);
    expect(g.state.treasures.daily).toBeUndefined();
  });
});
