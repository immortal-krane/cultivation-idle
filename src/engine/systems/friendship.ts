import { TECHNIQUE_LIST } from '../../data/combat';
import { COMPANIONS, COMPANION_BY_ID, type CompanionDef } from '../../data/companions';
import {
  CLOSE_FRIEND_AFFINITY,
  FRIEND_AFFINITY,
  FRIEND_DAO,
  FRIEND_GIFT,
  friendGiftScale,
  MAX_FRIEND_BONUSES,
  TRADE_EVERY_DAYS,
} from '../../data/friendship';
import { ITEMS } from '../../data/items';
import { MANUALS } from '../../data/manuals';
import { DAY_REAL_SEC } from '../../data/time';
import type { BonusLayer, Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { affinity, changeAffinity, isKnown } from './companions';
import { daoForElement } from './dao';
import { addItem, alreadyKnows, anyGradeIds, haveAnyGrade, itemCount, payAnyGrade } from './inventory';
import { natalStaysNote } from './natal';
import { witness } from './natures';

// Friendships beyond the Dao vow. See data/friendship.ts.

export type FriendTier = 'none' | 'friend' | 'close';

/** Someone you know well enough to trade with, who is not your partner and never was. */
export function friendTier(state: GameState, id: string): FriendTier {
  const c = state.companions;
  if (!COMPANION_BY_ID[id] || !isKnown(state, id) || c.partner === id || c.exes.includes(id)) return 'none';
  const a = affinity(state, id);
  return a >= CLOSE_FRIEND_AFFINITY ? 'close' : a >= FRIEND_AFFINITY ? 'friend' : 'none';
}

/**
 * The close friends whose bonus counts: the ones you chose first, then the closest (Aprix asked to
 * choose which of several counted). A choice that is no longer a close friend is passed over.
 */
export function bonusFriends(state: GameState): CompanionDef[] {
  const close = COMPANIONS.filter((d) => friendTier(state, d.id) === 'close');
  const picked = (state.companions.bonusPick ?? []).map((id) => close.find((d) => d.id === id)).filter((d): d is CompanionDef => !!d);
  const rest = close
    .filter((d) => !picked.includes(d))
    .sort((a, b) => affinity(state, b.id) - affinity(state, a.id) || a.id.localeCompare(b.id));
  return [...picked, ...rest].slice(0, MAX_FRIEND_BONUSES);
}

/** Count this close friend's bonus first, or stop choosing them. A full choice gives up its oldest. */
export function pickBonusFriend(g: GameContext, id: string, on: boolean): void {
  const c = g.state.companions;
  const list = (c.bonusPick ?? []).filter((x) => x !== id);
  if (on) {
    list.push(id);
    while (list.length > MAX_FRIEND_BONUSES) list.shift();
  }
  c.bonusPick = list;
  g.invalidate();
}

/** A close friend's gift as it stands now: its size grows with the friendship (data/friendship.ts). */
export function friendGift(state: GameState, d: CompanionDef): Modifier[] {
  const scale = friendGiftScale(affinity(state, d.id));
  return FRIEND_GIFT[d.path].map((m) => ({ key: m.key, value: Math.round(m.value * scale * 10) / 10 }));
}

/** The close friends' gifts, in the Bonds of the heart layer with your partner's (engine/modifiers.ts). */
export function friendModifierSources(state: GameState): { source: string; modifiers: Modifier[]; layer: BonusLayer }[] {
  return bonusFriends(state).map((d) => ({ source: `Friendship with ${d.name}`, modifiers: friendGift(state, d), layer: 'bonds' }));
}

const dayNow = (state: GameState) => state.time.worldSec / DAY_REAL_SEC;

/**
 * What a friend could hand over, by path (scrolls) and by element (manuals), cheapest first, each with
 * the realm it belongs to. Worked out once: finding them anew meant every item against every one of a
 * thousand arts, for each friend on the page, on every tick, and the Dao Companion page crawled.
 */
let shelves: Map<string, { id: string; realm: number }[]> | null = null;
function shelf(key: string): { id: string; realm: number }[] {
  if (!shelves) {
    shelves = new Map();
    const techniques = new Map(TECHNIQUE_LIST.map((t) => [t.id, t]));
    const put = (k: string, id: string, realm: number) => {
      const list = shelves!.get(k) ?? [];
      list.push({ id, realm });
      shelves!.set(k, list);
    };
    const items = Object.values(ITEMS).filter((i) => !i.steam).sort((a, b) => a.sellPrice - b.sellPrice);
    for (const i of items) {
      if (i.teaches?.kind === 'technique') {
        const t = techniques.get(i.teaches.id);
        if (t) put(`path:${t.path}`, i.id, t.realm ?? 0);
      } else if (i.teaches?.kind === 'manual') {
        const m = MANUALS[i.teaches.id];
        if (m?.element) put(`element:${m.element}`, i.id, m.realm ?? 0);
      }
    }
  }
  return shelves.get(key) ?? [];
}

export interface TradeOffer {
  /** What they ask for: something they treasure. */
  wants: string;
  /** What they give back, from their own path. */
  gives: { itemId: string; qty: number };
}

/**
 * What a friend offers this week. They ask for one thing they treasure, the cheapest you hold if you
 * hold any, and give back what their path has to teach you: a scroll of their path you have not
 * learned, a manual of their element you do not know (either for your realm or the next at most), or
 * failing those a seed of their Dao. Worked
 * out from what you know and hold rather than rolled, so the offer does not change on a reload.
 */
export function tradeOffer(state: GameState, id: string): TradeOffer | null {
  const def = COMPANION_BY_ID[id];
  const tier = friendTier(state, id);
  if (!def || tier === 'none') return null;
  // The least dear thing they treasure, and one you hold if you hold any: a friend does not ask for
  // your best sword in return for a scroll.
  const loves = [...def.loves].filter((l) => ITEMS[l]).sort((a, b) => ITEMS[a].sellPrice - ITEMS[b].sellPrice);
  if (!loves.length) return null;
  // Any grade of it will do: a Heaven-Made stew is still the stew they love (a player had to cook a
  // plain one to trade, 2026-11-23). The plainest you hold goes first.
  const wants = loves.find((l) => haveAnyGrade(state, l) > 0) ?? loves[0];
  const fresh = (itemId: string) => !alreadyKnows(state, itemId) && itemCount(state, itemId) <= 0;
  // Only what you could use soon: your realm's or the next. Past those, the cheapest scroll left of a
  // path was one for a realm far above you, worth more than your whole purse to sell (an Earth
  // Immortal was handed a hundred trillion stones' worth of Primordial Giant's Body every week).
  const within = (realm: number | undefined) => (realm ?? 0) <= state.player.realm + 1;

  const scroll = shelf(`path:${def.path}`).find((i) => within(i.realm) && fresh(i.id));
  if (scroll) return { wants, gives: { itemId: scroll.id, qty: 1 } };

  if (def.element) {
    const manual = shelf(`element:${def.element}`).find((i) => within(i.realm) && fresh(i.id));
    if (manual) return { wants, gives: { itemId: manual.id, qty: 1 } };
  }

  const dao = FRIEND_DAO[def.path] ?? daoForElement(def.element) ?? 'lightning';
  return { wants, gives: { itemId: `dao_seed_${dao}`, qty: tier === 'close' ? 2 : 1 } };
}

/** Why a trade cannot happen now, or null when it can. */
export function tradeBlocker(state: GameState, id: string): string | null {
  const def = COMPANION_BY_ID[id];
  const offer = tradeOffer(state, id);
  if (!def || !offer) return `You are not close enough to ${def?.name ?? 'them'} to trade.`;
  const last = state.companions.tradeDay[id];
  if (last !== undefined) {
    const wait = Math.ceil(last + TRADE_EVERY_DAYS - dayNow(state));
    if (wait > 0) return `${def.name} will trade again in ${wait} ${wait === 1 ? 'day' : 'days'}.`;
  }
  if (haveAnyGrade(state, offer.wants) <= 0) {
    // "You have none" would be wrong beside a ring that shows one: a natal treasure's bonded copy is not traded.
    const stays = natalStaysNote(state, anyGradeIds(offer.wants));
    return stays ? `${def.name} would trade for ${ITEMS[offer.wants].name}. ${stays}` : `${def.name} would trade for ${ITEMS[offer.wants].name}, and you have none.`;
  }
  return null;
}

export function tradeWithFriend(g: GameContext, id: string): boolean {
  const s = g.state;
  if (tradeBlocker(s, id)) return false;
  const def = COMPANION_BY_ID[id];
  const offer = tradeOffer(s, id)!;
  payAnyGrade(s, offer.wants, 1);
  addItem(s, offer.gives.itemId, offer.gives.qty);
  s.companions.tradeDay[id] = dayNow(s);
  // Something they treasure is still something they treasure, traded or not.
  changeAffinity(g, id, 2);
  const got = `${offer.gives.qty > 1 ? `${offer.gives.qty}× ` : ''}${ITEMS[offer.gives.itemId].name}`;
  g.log(`🤝 ${def.name} takes the ${ITEMS[offer.wants].name} and gives you ${got}.`, 'success');
  witness(g, 'trade', `Traded with ${def.name}`, id);
  g.invalidate();
  return true;
}
