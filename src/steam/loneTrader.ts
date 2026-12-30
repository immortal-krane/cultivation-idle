// A trader kept at a new place of a land that has no town, and so no market (Soul Valley, the Fallen Battlefield). What is sold is the
// trader's own list, as the place has it written down (spots/), as far as every plain town sells it too, and at a town's ordinary
// price, which is over twice what a thing sells for. No fame, courtesy or feast makes it cheaper.
//
// Who is asked, and never what: the goods are read here from the place itself, so nobody can name a list of their own. It is done through
// Game.world, as a day's hire is (doorRoom.ts), so the website's engine and what a ranked player may send stay as they are.
import { CONSIGNMENT_FEE_PCT, CONSIGNMENT_MULT } from '../data/auction';
import { REFINING_STONE } from '../data/crafting';
import { DAO_ABILITY_BY_DAO } from '../data/daoAbilities';
import { ITEMS } from '../data/items';
import { marketStock, SETTLEMENT_BY_REGION, SETTLEMENTS } from '../data/settlements';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import { spendStones, type GameState } from '../engine/state';
import { addItem } from '../engine/systems/inventory';
import { currentRegionId, isTravelling } from '../engine/systems/place';
import { HALLMARK_SELL_MULT } from '../engine/systems/unions';
import type { SpotPerson } from './spots/types';

type Keeper = SpotPerson | undefined;

/** The auction house after its cut, and To Unmake on gear at its highest. */
const HOUSE = CONSIGNMENT_MULT * (1 - CONSIGNMENT_FEE_PCT / 100);
const UNMADE = 1 + Math.max(0, ...(DAO_ABILITY_BY_DAO.destruction?.values ?? [])) / 100;
/** One piece of gear in five sold at the Unity of Destruction leaves a refining stone as well (systems/settlement.ts). */
const ASHES = 0.2;
/** The most anybody can ever have back for a thing, by selling it. The auction house rounds a whole lot, by half a stone at the most. */
export function mostBack(id: string): number {
  const { sellPrice, equip } = ITEMS[id];
  return Math.max(sellPrice * HOUSE + 0.5, Math.round(sellPrice * HALLMARK_SELL_MULT * (equip ? UNMADE : 1))) + (equip ? ASHES * mostBack(REFINING_STONE) : 0);
}

/** What every town sells, whatever its own trade, less the few things that could be bought and sold again for more. */
let shelf: { itemId: string; price: number }[] | undefined;
const townShelf = () => (shelf ??= marketStock({ ...SETTLEMENTS[0], tier: 'town', specialty: [] }).filter((e) => mostBack(e.itemId) < e.price));

/** What such a trader has, and for how much. Nothing on the road, or where the land they are counted in has a town. */
export function loneStock(s: GameState, who: Keeper): { itemId: string; price: number }[] {
  const goods = who?.serves?.includes('trade') ? (who.goods ?? []) : [];
  if (!goods.length || isTravelling(s) || SETTLEMENT_BY_REGION[currentRegionId(s)]) return [];
  return townShelf().filter((e) => goods.includes(e.itemId));
}

/** Buying from them. Whether it was sold. */
export function buyLone(g: Game, who: Keeper, itemId: string, n: number): boolean {
  if (!Number.isInteger(n) || n < 1) return false;
  return g.world((x) => {
    const price = loneStock(x.state, who).find((e) => e.itemId === itemId)?.price;
    if (price === undefined || x.state.spiritStones < price * n) return false;
    spendStones(x.state, price * n, 'Markets');
    addItem(x.state, itemId, n);
    x.log(`You buy ${n}× ${ITEMS[itemId].name} for ${amount(price * n)} spirit stones.`, 'info');
    x.invalidate();
    return true;
  });
}
