// What a thing of a house tells from the game's own data: the merchant who is in town, where an ore is mined, what is hunted in the
// land. The acts that lead here are in waitingMore.ts until the owner has read their words (finish/WORDS-houses-2.md).
import { MONSTERS } from '../../data/combat';
import { GATHER_BY_REGION } from '../../data/explore';
import { HUNTING_GROUNDS } from '../../data/hunt';
import { itemName } from '../../data/itemNames';
import { SETTLEMENT_BY_REGION } from '../../data/settlements';
import { SKILL_ACTIONS } from '../../data/skills';
import type { GameState } from '../../engine/state';
import { regionName } from '../../engine/systems/map';
import { merchantsHere, type MerchantWhere } from '../../engine/systems/merchants';
import { stallsHere, tradeBlocker } from '../../engine/systems/settlement';
import { stones } from '../doorAuction';
import { plain } from '../page';

const andList = (all: string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`);

/** The merchants one can buy of in this land now, as their own page has them (doorMerchant.ts). */
export const cartsAt = (s: GameState): MerchantWhere[] => (tradeBlocker(s, 'market') ? [] : merchantsHere(s));
export const cartSays = (all: MerchantWhere[]): string =>
  (all.length === 1 ? `${all[0].merchant.name}, ${all[0].merchant.title}, trades at this table today` : `${andList(all.map((w) => w.merchant.name))} trade at this table today`);

/** Of the ores of this land that their realm can mine, the one found in the fewest lands; of two alike, the harder one. */
export function rareOre(s: GameState, land: string) {
  const landsOf = (id: string) => Object.keys(GATHER_BY_REGION).filter((r) => GATHER_BY_REGION[r].includes(id));
  const found = (GATHER_BY_REGION[land] ?? []).map((id) => SKILL_ACTIONS[id]).filter((a) => a.skill === 'mining' && (a.realmReq ?? 0) <= s.player.realm);
  const action = found.sort((a, b) => landsOf(a.id).length - landsOf(b.id).length || b.level - a.level)[0];
  return action ? { action, item: action.outputs[0].itemId, others: landsOf(action.id).filter((r) => r !== land) } : null;
}

export function oreTold(s: GameState, land: string): { text: string[]; notes: string[] } {
  const ore = rareOre(s, land);
  if (!ore) return { text: [], notes: [] };
  const lies = ore.others.length ? `this land, and also in ${andList(ore.others.map(regionName))}` : 'this land and in no other';
  const town = SETTLEMENT_BY_REGION[land];
  const shut = town?.venues.includes('market') ? tradeBlocker(s, 'market') : null;
  const stall = town?.venues.includes('market') && !shut ? stallsHere(s).find((e) => e.itemId === ore.item) : undefined;
  const market = !town?.venues.includes('market') ? 'There is no market in this land to ask.'
    : shut ? shut : stall ? `The market at ${town.name} sells it, ${stones(stall.price)} for one.` : `The market at ${town.name} does not sell it.`;
  return {
    text: [`Of the ores of this land that your realm can mine, ${plain(itemName(ore.item))} is found in the fewest lands. It is mined in ${lies}, and it asks for mining of level ${ore.action.level}.`],
    notes: [market],
  };
}

export const groundsOf = (land: string) => HUNTING_GROUNDS.filter((g) => g.regionId === land);
export function roamsTold(land: string): string[] {
  return [
    'Whatever made this heap is not in it. This is what is hunted in this land now, and where.',
    ...groundsOf(land).map((g) => `${g.name}: ${andList(g.monsters.map((m) => plain(MONSTERS[m].name)))}.${g.king ? ` ${plain(MONSTERS[g.king].name)} keeps a lair there.` : ''}`),
  ];
}
