import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setClock } from '../engine/clock';
import { Game } from '../engine/game';
import { deserialize, serialize } from '../engine/save';
import { createInitialState, SAVE_VERSION, type GameState } from '../engine/state';
import { itemCount } from '../engine/systems/inventory';
import { madeGoods, placeOrder, priceOf, takeOrders } from '../engine/systems/world/commission';
import { SHIPPED_DEFS } from '../steam/works/shipped';
import { consignmentValue } from './auction';
import { ITEMS } from './items';
import { STARTER_MANUALS } from './manuals';
import { marketStock, restaurantMenu, SETTLEMENTS } from './settlements';
import { SKILL_ACTIONS } from './skills';
import { PIECE_BY_ID } from './steamCrafts';

// From the rice to the cake (card c84): a miller grinds, a beekeeper bakes, and nobody grows rich by it.

const MILLS = ['house.miller', 'willowmere:townMillrace.stones'];
const ground = (id: string) => SHIPPED_DEFS.makers.find((d) => d.id === id)!.makes.find((m) => m.what === 'flour')!;
const CAKE = PIECE_BY_ID['bees.millrace'];

describe('flour and the Millrace Cake', () => {
  it('are ground at every mill alike, and baked of that flour', () => {
    expect([ITEMS.flour.name, ITEMS.millrace_cake.name]).toEqual(['Flour', 'Millrace Cake']);
    for (const m of MILLS) expect(ground(m), m).toEqual({ what: 'flour', n: 4, uses: [['spirit_rice', 6]], hours: 3 });
    expect(SHIPPED_DEFS.makers.filter((d) => d.makes.some((m) => m.what === 'flour')).map((d) => d.id).sort()).toEqual([...MILLS].sort());
    expect([CAKE.uses, CAKE.makes]).toEqual([[['flour', 2], ['pale_honey', 1]], ['millrace_cake', 1]]);
  });

  it('are never seen on the website: no recipe names them and nobody sells them', () => {
    for (const id of ['flour', 'millrace_cake']) {
      expect(ITEMS[id].steam, id).toBe(true);
      expect(Object.values(SKILL_ACTIONS).filter((a) => [...a.inputs, ...a.outputs].some((x) => x.itemId === id)), id).toEqual([]);
      for (const town of SETTLEMENTS) expect([...marketStock(town), ...restaurantMenu(town)].map((x) => x.itemId), `${id} ${town.id}`).not.toContain(id);
    }
  });

  it('sell for no more than went into them, at each step and all the way, even when every order comes out better and the auction house takes it all', () => {
    const sold = (id: string, qty: number): number => Math.max(ITEMS[id].sellPrice * qty, consignmentValue(ITEMS[id].sellPrice, qty));
    // The rice at what it sells for: nobody has it for less, for who grew it could have sold it.
    const rice = Math.min(ITEMS.spirit_rice.sellPrice, ...SETTLEMENTS.flatMap((t) => marketStock(t).filter((x) => x.itemId === 'spirit_rice').map((x) => x.price)));
    expect(rice).toBe(2);
    for (const mill of MILLS) for (const fine of [false, true]) {
      const made = ground(mill), [id, qty] = madeGoods('flour', made.n, fine), paid = rice * 6 + priceOf(made);
      expect(sold(id, qty * 100), `${mill} ${fine}`).toBeLessThanOrEqual(paid * 100);
      const cake = (paid / qty) * 2 + ITEMS.pale_honey.sellPrice;
      expect(sold('millrace_cake', 100), `${mill} ${fine}`).toBeLessThanOrEqual(cake * 100);
    }
  });

  it('heal more than plain steamed rice, and far less than braised meat', () => {
    expect(ITEMS.millrace_cake.food!.heal).toBeGreaterThan(ITEMS.steamed_spirit_rice.food!.heal);
    expect(ITEMS.millrace_cake.food!.heal).toBeLessThan(ITEMS.herb_braised_meat.food!.heal / 2);
  });
});

describe('from the rice to the cake', () => {
  let g: Game;
  const s = (): GameState => g.state;
  beforeEach(() => {
    const now = Date.UTC(2026, 11, 29, 12);
    setClock(() => now);
    g = new Game(createInitialState(7, now), 'flour-test');
    g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  });
  afterEach(() => { g.dispose(); setClock(null); });

  it('takes the rice and the price, gives the flour after three hours, and lets only a beekeeper of some practice bake', () => {
    const made = ground('house.miller');
    Object.assign(s().bank, { spirit_rice: 6, pale_honey: 2 });
    s().spiritStones = priceOf(made);
    expect(placeOrder(g, 'house.miller', made, 0)).toBe(true);
    expect([itemCount(s(), 'spirit_rice'), s().spiritStones]).toEqual([0, 0]);
    expect(takeOrders(g, 'house.miller')).toEqual([]);
    s().time.worldSec += made.hours * 3600;
    // It waits in the save, whose shape is what it was.
    expect(SAVE_VERSION).toBe(172);
    expect(deserialize(serialize(s())).kept.world.orders).toEqual(s().kept.world.orders);
    expect(takeOrders(g, 'house.miller').map((x) => x.itemId)).toEqual(['flour']);
    const flour = itemCount(s(), 'flour');
    expect([4, 5]).toContain(flour);
    expect(g.makePiece(CAKE.id)).toEqual([]);
    g.beginCraft('bees');
    expect(g.makePiece(CAKE.id)).toEqual([]);
    for (const id of ['bees.pale', 'bees.clear', 'bees.dark']) s().known.steps[`made.${id}`] = 1;
    g.makePiece(CAKE.id);
    expect([itemCount(s(), 'millrace_cake'), itemCount(s(), 'flour'), itemCount(s(), 'pale_honey')]).toEqual([1, flour - 2, 1]);
    const kept = deserialize(serialize(s()));
    expect([kept.bank.millrace_cake, kept.bank.flour]).toEqual([1, flour - 2]);
  });
});
