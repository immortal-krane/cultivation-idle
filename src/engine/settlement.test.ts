import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { MONSTERS, REGIONS } from '../data/combat';
import { marketStock, restaurantMenu, SETTLEMENTS, soldOnlyIn, TEAS, TIERS, teaList, type SettlementDef } from '../data/settlements';
import { auctionBlocker } from './systems/auction';
import { here, menuHere, queueMarketBuys, stallsHere, teasHere, tradeBlocker } from './systems/settlement';
import { SKILL_ACTIONS } from '../data/skills';
import { queueCraft } from './systems/activityQueue';
import { queueShortages } from './systems/queueProjection';
import { itemCount, MEAL_BUFF_ID, sellBlocker } from './systems/inventory';
import { Game } from './game';
import { createInitialState } from './state';

// Cities and towns. The economy here is the first place in the game where spirit stones buy
// ordinary goods, so the rules that matter are the ones that stop it being a money printer or a
// shortcut around forging — and the one that stops a market following you into a swamp.

function cultivator(stones = 1_000_000, regionId = 'azureFoothills'): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({
    name: 'T', gender: 'female',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null, luck: 50, manual: 'basicBreathing', path: 'jian',
  });
  g.state.spiritStones = stones;
  g.state.map.regionId = regionId;
  g.state.action = null;
  return g;
}

const townOf = (id: string): SettlementDef => SETTLEMENTS.find((s) => s.id === id)!;

describe('where the settlements stand', () => {
  it('every settlement is in a region that exists, and no region holds two', () => {
    const regions = SETTLEMENTS.map((s) => s.regionId);
    for (const s of SETTLEMENTS) {
      expect(REGION_MAP_BY_ID[s.regionId], `${s.name} stands in "${s.regionId}", which is not on the map`).toBeTruthy();
    }
    expect(new Set(regions).size, 'two settlements in one region').toBe(regions.length);
    expect(new Set(SETTLEMENTS.map((s) => s.id)).size).toBe(SETTLEMENTS.length);
    expect(new Set(SETTLEMENTS.map((s) => s.name)).size).toBe(SETTLEMENTS.length);
  });

  it('leaves somewhere empty, because a market you cannot walk away from is not a place', () => {
    expect(SETTLEMENTS.length).toBeLessThan(Object.keys(REGION_MAP_BY_ID).length);
  });

  it('puts a full town where everyone starts, so a player who never travels loses nothing', () => {
    // The auction hall used to follow the player everywhere. Gating it on geography is only fair
    // if the ground you begin on has one.
    const home = SETTLEMENTS.find((s) => s.regionId === 'azureFoothills');
    expect(home, 'no settlement in the starting region').toBeTruthy();
    expect(home!.venues).toContain('auction');
    expect(home!.venues).toContain('market');
  });

  it('stocks specialties that are real items, and never smuggles gear in as one', () => {
    for (const s of SETTLEMENTS) {
      for (const id of s.specialty) {
        expect(ITEMS[id], `${s.name} stocks "${id}", which is not an item`).toBeTruthy();
        expect(ITEMS[id].equip, `${s.name} sells ${ITEMS[id].name} as a local speciality, dodging the gear cap`).toBeUndefined();
      }
    }
  });
});

describe('what a market will and will not sell', () => {
  it('deals in goods, not in scriptures or heavenly treasures', () => {
    for (const s of SETTLEMENTS) {
      for (const e of marketStock(s)) {
        const item = ITEMS[e.itemId];
        expect(['manual', 'treasure', 'egg', 'puppet', 'formation', 'currency']).not.toContain(item.category);
        expect(item.teaches, `${item.name} teaches something and belongs in the pavilion`).toBeUndefined();
      }
    }
  });

  it('never sells gear above its tier, so the best robe is always forged, looted or won', () => {
    for (const s of SETTLEMENTS) {
      const cap = TIERS[s.tier].gearRealm;
      for (const e of marketStock(s)) {
        const equip = ITEMS[e.itemId].equip;
        if (equip) {
          expect(equip.realmReq, `${s.name} (${s.tier}) sells ${ITEMS[e.itemId].name} at realm ${equip.realmReq}`).toBeLessThanOrEqual(cap);
        }
      }
    }
  });

  it('always charges more than it pays, so there is no loop that prints stones', () => {
    // Buy at the asking price, sell straight back, and you must be poorer. Every market, every item.
    for (const s of SETTLEMENTS) {
      for (const e of marketStock(s)) {
        expect(e.price, `${s.name} would buy ${ITEMS[e.itemId].name} back for more than it sold it`).toBeGreaterThan(
          ITEMS[e.itemId].sellPrice,
        );
      }
    }
  });

  it('a city has deeper shelves and softer prices than a village', () => {
    const city = marketStock(townOf('cinderforge'));
    const village = marketStock(townOf('nineleaf'));
    expect(city.length).toBeGreaterThan(village.length);
    expect(TIERS.city.markup).toBeLessThan(TIERS.village.markup);
  });

  it('stocks its own local goods whatever else the rules say, because that is why you came', () => {
    // The craft band pulls exotic reagents off every other shelf in the world. It must not pull a
    // settlement's own produce off its own, or the line under its name stops being true.
    for (const s of SETTLEMENTS) {
      const ids = marketStock(s).map((e) => e.itemId);
      for (const id of s.specialty) expect(ids, `${ITEMS[id].name} is not on ${s.name}'s own shelves`).toContain(id);
    }
  });

  it('sells nobody else’s local goods, however big the city', () => {
    // The biggest market in the region still cannot sell you marsh poison or jungle gu.
    for (const s of SETTLEMENTS) {
      const mine = new Set(s.specialty);
      for (const e of marketStock(s)) {
        const owner = soldOnlyIn(e.itemId);
        if (owner && !mine.has(e.itemId)) {
          throw new Error(`${s.name} sells ${ITEMS[e.itemId].name}, which belongs to ${owner.name}`);
        }
      }
    }
  });
});

describe('buying what a queued craft is missing', () => {
  it('lists what is sold here with its whole price, and buying it feeds the job', () => {
    const g = cultivator();
    const prices = new Map(stallsHere(g.state).map((e) => [e.itemId, e.price]));
    const recipe = Object.values(SKILL_ACTIONS).find((a) => a.level === 1 && a.realmReq === undefined && a.inputs.length > 0 && a.inputs.every((i) => prices.has(i.itemId)))!;
    for (const i of recipe.inputs) delete g.state.bank[i.itemId];
    // Two jobs short of the same: the second's purchase covers the first's share too.
    queueCraft(g.state, recipe.id, 3);
    queueCraft(g.state, recipe.id, 2);
    const one = queueMarketBuys(g.state, 0);
    expect(one.buys).toEqual(recipe.inputs.map((i) => ({ itemId: i.itemId, qty: i.qty * 3, cost: prices.get(i.itemId)! * i.qty * 3 })));
    expect(one.cost).toBe(one.buys.reduce((n, b) => n + b.cost, 0));
    const both = queueMarketBuys(g.state, 1);
    expect(both.buys.map((b) => b.qty)).toEqual(recipe.inputs.map((i) => i.qty * 5));
    const stones = g.state.spiritStones;
    for (const b of both.buys) expect(g.buyGoods(b.itemId, b.qty)).toBe(true);
    expect(g.state.spiritStones).toBe(stones - both.cost);
    expect(queueShortages(g.state).flat()).toEqual([]);
    // No town, no offer.
    for (const i of recipe.inputs) delete g.state.bank[i.itemId];
    g.state.map.regionId = Object.keys(REGION_MAP_BY_ID).find((id) => !SETTLEMENTS.some((t) => t.regionId === id))!;
    expect(queueMarketBuys(g.state, 0).buys).toEqual([]);
  });
});

describe('buying and selling', () => {
  it('takes the stones and hands over the goods', () => {
    // A new cultivator starts with a few pills in the bag, so what matters is the change.
    const g = cultivator();
    const entry = stallsHere(g.state).find((e) => e.itemId === 'minor_healing_pill')!;
    const stones = g.state.spiritStones;
    const held = itemCount(g.state, 'minor_healing_pill');

    expect(g.buyGoods('minor_healing_pill', 3)).toBe(true);
    expect(itemCount(g.state, 'minor_healing_pill')).toBe(held + 3);
    expect(g.state.spiritStones).toBe(stones - entry.price * 3);
  });

  it('refuses what you cannot afford, and takes nothing for the refusal', () => {
    const g = cultivator(1);
    const held = itemCount(g.state, 'minor_healing_pill');
    expect(g.buyGoods('minor_healing_pill', 1)).toBe(false);
    expect(g.state.spiritStones).toBe(1);
    expect(itemCount(g.state, 'minor_healing_pill')).toBe(held);
  });

  it('will not sell you another region’s local goods at any price', () => {
    // Nineleaf's gu stock is Nineleaf's. Standing in Cloudrest with a million stones does not
    // reach it, which is the only thing that makes "the only shelves in the region" a true claim.
    const g = cultivator();
    const stones = g.state.spiritStones;
    expect(stallsHere(g.state).some((e) => e.itemId === 'gu_venom')).toBe(false);
    expect(g.buyGoods('gu_venom', 1)).toBe(false);
    expect(g.state.spiritStones).toBe(stones);
  });

  it('pays for what you carry, and only for what you carry', () => {
    const g = cultivator();
    g.buyGoods('minor_healing_pill', 5);
    const stones = g.state.spiritStones;
    const held = itemCount(g.state, 'minor_healing_pill');

    expect(g.sellGoods('minor_healing_pill', 2)).toBe(true);
    expect(itemCount(g.state, 'minor_healing_pill')).toBe(held - 2);
    expect(g.state.spiritStones).toBe(stones + ITEMS.minor_healing_pill.sellPrice * 2);

    // Asking for more than you hold sells what you hold rather than inventing the rest.
    g.sellGoods('minor_healing_pill', 999);
    expect(itemCount(g.state, 'minor_healing_pill')).toBe(0);
  });

  it('sends you to the one place that stocks a local good, rather than leaving you to hunt', () => {
    expect(soldOnlyIn('gu_venom')?.name).toBe('Nineleaf Camp');
    expect(soldOnlyIn('frost_jade')?.name).toBe('Frostmarch Hold');
    expect(soldOnlyIn('minor_healing_pill'), 'a staple was made exclusive to one town').toBeNull();
  });
});

describe('standing somewhere with nobody in it', () => {
  it('has no market, no kitchen and no hall', () => {
    const g = cultivator(1_000_000, 'soulValley');
    expect(here(g.state)).toBeNull();
    expect(stallsHere(g.state)).toEqual([]);
    expect(menuHere(g.state)).toEqual([]);
    expect(teasHere(g.state)).toEqual([]);
    for (const venue of ['market', 'auction', 'restaurant', 'teahouse'] as const) {
      expect(tradeBlocker(g.state, venue)).toBeTruthy();
    }
  });

  it('refuses the transaction rather than quietly succeeding', () => {
    const g = cultivator(1_000_000, 'soulValley');
    const stones = g.state.spiritStones;
    expect(g.buyGoods('minor_healing_pill', 1)).toBe(false);
    expect(g.eatOut('steamed_spirit_rice')).toBe(false);
    expect(g.takeTea('roadside')).toBe(false);
    expect(g.state.spiritStones).toBe(stones);
  });

  it('shuts the auction hall too, and says where it is', () => {
    const wild = cultivator(1_000_000, 'soulValley');
    expect(auctionBlocker(wild.state)).toBeTruthy();
    const home = cultivator(1_000_000, 'azureFoothills');
    expect(auctionBlocker(home.state)).toBeNull();
  });

  it('shuts everything while you are still walking, even towards a city', () => {
    const g = cultivator(1_000_000, 'azureFoothills');
    g.state.map.travellingTo = 'emberWastes';
    g.state.map.arrivesOnDay = 9_999;
    expect(here(g.state)).toBeNull();
    expect(g.buyGoods('minor_healing_pill', 1)).toBe(false);
  });

  it('will not buy what you are carrying either: a storage ring is a bag, not a shopfront', () => {
    const g = cultivator(0, 'soulValley');
    g.state.bank.spirit_grass = 40;
    expect(sellBlocker(g.state)).toBeTruthy();

    g.sell('spirit_grass', 40);
    expect(itemCount(g.state, 'spirit_grass'), 'sold to nobody in an empty valley').toBe(40);
    expect(g.state.spiritStones).toBe(0);
  });

  it('buys it the moment you reach a market', () => {
    const g = cultivator(0, 'azureFoothills');
    g.state.bank.spirit_grass = 40;
    expect(sellBlocker(g.state)).toBeNull();

    g.sell('spirit_grass', 40);
    expect(itemCount(g.state, 'spirit_grass')).toBe(0);
    expect(g.state.spiritStones).toBe(ITEMS.spirit_grass.sellPrice * 40);
  });

  it('never strands anybody: you can always fight your way back to a road', () => {
    // Travel costs spirit stones, and selling now needs a counter to sell across. A region with
    // neither a market nor anything to kill would be a place a broke cultivator could not leave.
    for (const regionId of Object.keys(REGION_MAP_BY_ID)) {
      if (SETTLEMENTS.some((s) => s.regionId === regionId)) continue;
      const hunting = REGIONS.find((r) => r.id === regionId);
      expect(hunting, `${regionId} has no market and no hunting ground`).toBeTruthy();
      expect(hunting!.monsters.length, `${regionId} has nobody to sell to and nothing to kill`).toBeGreaterThan(0);
      // And what lives there pays in stones, not only in loot.
      const pays = hunting!.monsters.some((id) => (MONSTERS[id]?.spiritStones[1] ?? 0) > 0);
      expect(pays, `nothing in ${regionId} drops a spirit stone`).toBe(true);
    }
  });

  it('names a venue the settlement does not have, rather than refusing without a reason', () => {
    // Nineleaf Camp has a market and a kitchen and nothing else.
    const g = cultivator(1_000_000, 'venomJungle');
    expect(tradeBlocker(g.state, 'market')).toBeNull();
    expect(tradeBlocker(g.state, 'teahouse')).toContain('teahouse');
    expect(tradeBlocker(g.state, 'auction')).toContain('auction hall');
  });
});

describe('the restaurant and the teahouse', () => {
  it('serves the plate rather than wrapping it: nothing reaches your storage ring', () => {
    const g = cultivator();
    const dish = menuHere(g.state).find((d) => ITEMS[d.itemId].food?.buff)!;
    g.state.player.hp = 1;
    const stones = g.state.spiritStones;

    expect(g.eatOut(dish.itemId)).toBe(true);
    expect(g.state.spiritStones).toBe(stones - dish.price);
    expect(itemCount(g.state, dish.itemId), 'the dish was put in the bag instead of eaten').toBe(0);
    expect(g.state.player.hp).toBeGreaterThan(1);
    expect(g.state.buffs.some((b) => b.id === MEAL_BUFF_ID)).toBe(true);
  });

  it('charges far more than the ingredients, so cooking it yourself stays worth doing', () => {
    for (const s of SETTLEMENTS) {
      for (const d of restaurantMenu(s)) {
        expect(d.price).toBeGreaterThan(ITEMS[d.itemId].sellPrice * 4);
      }
    }
  });

  it('will not cook above its kitchen', () => {
    const village = restaurantMenu(townOf('nineleaf'));
    const city = restaurantMenu(townOf('cinderforge'));
    expect(village.length).toBeLessThan(city.length);
    for (const d of village) expect(ITEMS[d.itemId].sellPrice).toBeLessThanOrEqual(TIERS.village.menuCeiling);
  });

  it('a village pot is not a city reserve', () => {
    expect(teaList(townOf('reedmoor')).map((t) => t.id)).toEqual(['roadside']);
    expect(teaList(townOf('cinderforge')).length).toBe(TEAS.length);
  });

  it('tea takes the meal slot, so you have either eaten or drunk', () => {
    const g = cultivator();
    const dish = menuHere(g.state).find((d) => ITEMS[d.itemId].food?.buff)!;
    g.eatOut(dish.itemId);
    expect(g.takeTea('roadside')).toBe(true);

    const meals = g.state.buffs.filter((b) => b.id === MEAL_BUFF_ID);
    expect(meals, 'a cultivator is running on a meal and a pot at once').toHaveLength(1);
    expect(meals[0].name).toBe('Roadside Brew');
  });

  it('refuses a tea this house does not brew, and charges nothing for asking', () => {
    const g = cultivator(10_000_000, 'blackwindMarsh');
    const stones = g.state.spiritStones;
    expect(g.takeTea('spiritVein')).toBe(false);
    expect(g.state.spiritStones).toBe(stones);
  });

  it('every tea helps with cultivation rather than with fighting, which is the point of sitting down', () => {
    const combat = new Set(['attackPct', 'attackFlat', 'maxHpPct', 'critChancePct', 'attackSpeedPct']);
    for (const t of TEAS) {
      for (const m of t.modifiers) expect(combat.has(m.key), `${t.name} grants ${m.key}`).toBe(false);
    }
  });
});

describe('junk', () => {
  // A player wanted to sell what they no longer need without a click per kind, and knew an
  // automatic seller would make things too easy. The player marks junk; a market sells it at once.
  it('sells everything marked, and every scroll you already know, and nothing else', () => {
    const g = cultivator(0);
    g.state.bank.wolf_pelt = 5;
    g.state.bank.spirit_grass = 7;
    g.state.bank.manual_azure_wood = 1;
    g.state.player.learnedManuals.push('azureWoodScripture');
    g.toggleJunk('wolf_pelt');
    expect(g.sellJunk()).toBeGreaterThan(0);
    expect(itemCount(g.state, 'wolf_pelt')).toBe(0);
    expect(itemCount(g.state, 'manual_azure_wood')).toBe(0);
    expect(itemCount(g.state, 'spirit_grass')).toBe(7);
    expect(g.state.spiritStones).toBeGreaterThan(0);
  });

  it('unmarking takes it back off the list, and away from a market nothing sells', () => {
    const g = cultivator(0);
    g.state.bank.wolf_pelt = 5;
    g.toggleJunk('wolf_pelt');
    g.toggleJunk('wolf_pelt');
    expect(g.sellJunk()).toBe(0);
    g.toggleJunk('wolf_pelt');
    g.state.map.travellingTo = REGION_MAP_BY_ID.azureFoothills.neighbours[0];
    expect(g.sellJunk()).toBe(0);
    expect(itemCount(g.state, 'wolf_pelt')).toBe(5);
  });
});
