import { expect, it } from 'vitest';
import { doctorFee } from '../data/aroundFights';
import { LOT_POOL } from '../data/auction';
import { incenseCost } from '../data/carry';
import { purgeCost } from '../data/resistance';
import { hallGiftCost } from '../data/sectHalls';
import { SETTLEMENTS } from '../data/settlements';
import { TREASURE_BY_ID } from '../data/treasures';
import { createInitialState } from './state';
import { coronationCost, ownTownCost } from './systems/arcs';
import { lotOpeningBid } from './systems/auction';
import { foundCost, moveCost, townBuyPrice, townRentPrice } from './systems/clan';
import { vowCost } from './systems/companions';
import { expeditionCost } from './systems/expeditions';
import { retreatCost } from './systems/imprintLife';
import { banquetCost } from './systems/ownSect';
import { embersHurryCost } from './systems/races';
import { leadPrice } from './systems/treasureLeads';
import { temperCost } from './systems/treasures';
import { joinFee } from './systems/unions';

it('fixed prices survive wealth and breakthroughs for identical purchases', () => {
  const s = createInitialState(72, 0);
  const quotes = () => {
    const r = s.player.realm;
    return [
      doctorFee(r), incenseCost(r), purgeCost(r), hallGiftCost(r), retreatCost(r),
      vowCost(s), expeditionCost(s, 2), banquetCost(s), embersHurryCost(s), leadPrice(s),
      joinFee(s), foundCost(s), moveCost(s), ownTownCost(s), coronationCost(s),
      ...SETTLEMENTS.flatMap(t => [townBuyPrice(s, t.id), townRentPrice(s, t.id)]),
      ...Object.keys(TREASURE_BY_ID).map(defId => temperCost(s, {
        uid: 1, defId, subdued: true, devourPoints: 0, devoured: 0, foundAt: 0, temperedDay: -1,
      }).stones),
      ...LOT_POOL.map(d => lotOpeningBid(s, {
        uid: 1, kind: d.kind, defId: d.id, qty: d.qty, bid: 0, leader: null, rivals: [], settled: false, outcome: null,
      })),
    ];
  };
  const prices = quotes();
  expect(prices.every(p => p !== null && Number.isFinite(p) && p > 0)).toBe(true);
  s.spiritStones = 1e28;
  expect(quotes()).toEqual(prices);
  for (const realm of [4, 11, 20, 41]) {
    s.player.realm = realm;
    expect(quotes()).toEqual(prices);
  }
  expect(expeditionCost(s, 4)).toBe(2 * expeditionCost(s, 2));
});
