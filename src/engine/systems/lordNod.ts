/**
 * Many ways to one goal (roadmap stage 46, release 3): an immortal breakthrough asks for a lord of
 * your realm's acknowledgement (systems/cultivation.ts). Beating one in a fight is the quickest
 * way, and it stays the quickest. The other two cost more:
 * - **A gift.** The lord accepts crafted masterworks from the best your crafts can make near your
 *   realm: LORD_GIFT_PIECES of them, gone at once. The alchemist trades.
 * - **A word.** Someone who matters to you vouches: your Dao companion at a deep bond, a disciple who
 *   would die for you, or the sect you founded. The lord's answer takes LORD_WORD_DAYS to come.
 */
import { realmLords } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { COMPANION_BY_ID } from '../../data/companions';
import { REALMS } from '../../data/realms';
import { SKILL_ACTIONS } from '../../data/skills';
import type { MonsterDef, SkillId } from '../../data/types';
import { DAY_REAL_SEC } from '../../data/time';
import type { GameContext, GameState } from '../state';
import { bondLevel } from './companions';
import { itemCount, removeItem } from './inventory';
import { isStarredItem } from './presets';
import { isNatal } from './natal';
import { isLocked } from './settlement';

/** Crafted pieces a lord accepts in place of a fight. */
export const LORD_GIFT_PIECES = 40;
/** How many realms below the best recipe you can make a piece may come from and still count. */
export const LORD_GIFT_TIERS = 2;
/** In-game days a lord takes to answer a word on your behalf. */
export const LORD_WORD_DAYS = 30;
/** What vouching asks of the one who does it. */
export const WORD_BOND_LEVEL = 7;
export const WORD_CLOSENESS = 90;

const CRAFTS: ReadonlySet<SkillId> = new Set<SkillId>(['alchemy', 'forging', 'talismans', 'formations', 'cuisine', 'puppetry', 'enchanting']);

/** Each crafted item's realm: the realm of the recipe that makes it (a grade takes its base's). */
const CRAFTED_REALM: Map<string, number> = (() => {
  const m = new Map<string, number>();
  for (const a of Object.values(SKILL_ACTIONS)) {
    if (!CRAFTS.has(a.skill) || !a.inputs.length) continue;
    for (const o of a.outputs) m.set(o.itemId, Math.max(m.get(o.itemId) ?? 0, a.realmReq ?? 0));
  }
  return m;
})();

function craftedRealm(itemId: string): number | undefined {
  return CRAFTED_REALM.get(itemId) ?? CRAFTED_REALM.get(ITEMS[itemId]?.baseId ?? '');
}

/** The lowest realm a crafted piece may be made for and still be worth a lord's while, now. */
export function giftFloor(state: GameState): number {
  let best = 0;
  for (const r of CRAFTED_REALM.values()) if (r <= state.player.realm && r > best) best = r;
  return Math.max(0, best - LORD_GIFT_TIERS);
}

/** What would be offered, the finest first: crafted, of your realm's worth, not locked or starred. */
export function giftPieces(state: GameState): { itemId: string; qty: number }[] {
  const floor = giftFloor(state);
  const fit = Object.keys(state.bank)
    .filter((id) => itemCount(state, id) > 0 && (craftedRealm(id) ?? -1) >= floor)
    // Nothing you have locked in your ring or starred, in any grade of it, and nothing you are wearing
    // (that is not in the ring).
    .filter((id) => !isLocked(state, id) && !isStarredItem(state, id) && !isNatal(state, id))
    .sort((a, b) => (craftedRealm(b) ?? 0) - (craftedRealm(a) ?? 0) || (ITEMS[b].sellPrice ?? 0) - (ITEMS[a].sellPrice ?? 0));
  const out: { itemId: string; qty: number }[] = [];
  let left = LORD_GIFT_PIECES;
  for (const id of fit) {
    if (left <= 0) break;
    const qty = Math.min(left, itemCount(state, id));
    out.push({ itemId: id, qty });
    left -= qty;
  }
  return out;
}

const today = (s: GameState) => Math.floor(s.time.worldSec / DAY_REAL_SEC);

/** How the lords of your realm stand toward you without a fight: acknowledged, waiting on a word, or not yet. */
export function lordNod(state: GameState): { by: 'gift' | 'word'; daysLeft: number } | null {
  const n = state.lordNods.find((x) => x.realm === state.player.realm && x.by !== 'fight');
  return n && n.by !== 'fight' ? { by: n.by, daysLeft: Math.max(0, n.readyDay - today(state)) } : null;
}

/**
 * Whether a lord of this realm fell to you in this life. A lord beaten in a past life does not count:
 * each life answers its lords again (the owner, 2026-12-06).
 */
export function lordBeatenThisLife(state: GameState, realm = state.player.realm): boolean {
  return state.lordNods.some((x) => x.realm === realm && x.by === 'fight');
}

/** Note a lord's fall for this life (systems/combat.ts, on a kill). Anything else is not a lord. */
export function noteLordBeaten(state: GameState, m: MonsterDef): void {
  if (!m.boss || m.guardian || lordBeatenThisLife(state, m.realm)) return;
  state.lordNods.push({ realm: m.realm, by: 'fight', readyDay: today(state) });
}

/** Whether a lord of your realm has acknowledged you without a fight. */
export function lordNodMet(state: GameState): boolean {
  const n = lordNod(state);
  return !!n && n.daysLeft === 0;
}

/**
 * The lords the coming breakthrough asks you to answer: those of your own realm, and only when the
 * realm ahead is an immortal's. A mortal breakthrough asks for none, though its realm has lords too.
 * The one rule for the requirement itself (systems/cultivation.ts) and for the gift and the word here.
 */
export function lordsAsked(state: GameState): MonsterDef[] {
  return REALMS[state.player.realm + 1]?.immortal ? realmLords(state.player.realm) : [];
}

/** Whether the coming breakthrough asks for a lord at all. */
export function lordAsked(state: GameState): boolean {
  return lordsAsked(state).length > 0;
}

export function giftBlocker(state: GameState): string | null {
  if (!lordAsked(state)) return 'No lord of your realm asks for anything.';
  if (lordBeatenThisLife(state)) return 'You have already beaten a lord of your realm in this life.';
  if (lordNod(state)) return 'A lord of your realm has already been answered.';
  const have = giftPieces(state).reduce((n, p) => n + p.qty, 0);
  if (have < LORD_GIFT_PIECES) return `Needs ${LORD_GIFT_PIECES} crafted pieces from recipes of ${giftFloor(state) === 0 ? 'any realm' : `your best two realms of craft`} (you have ${have}).`;
  return null;
}

/** Offer the lord crafted masterworks in place of a fight. */
export function offerGift(g: GameContext): boolean {
  const s = g.state;
  if (giftBlocker(s)) return false;
  const pieces = giftPieces(s);
  for (const p of pieces) removeItem(s, p.itemId, p.qty);
  s.lordNods.push({ realm: s.player.realm, by: 'gift', readyDay: today(s) });
  g.log(`🎁 You send ${LORD_GIFT_PIECES} pieces of your finest work to the lords of your realm. They are accepted: you are acknowledged without a blow.`, 'realm');
  g.invalidate();
  return true;
}

/** Who could vouch for you now, the strongest word first. */
export function vouchers(state: GameState): { id: string; name: string }[] {
  const out: { id: string; name: string }[] = [];
  const partner = state.companions.partner;
  if (partner && bondLevel(state) >= WORD_BOND_LEVEL) out.push({ id: 'partner', name: COMPANION_BY_ID[partner]?.name ?? 'Your Dao companion' });
  for (const d of state.lineage.disciples) if (d.closeness >= WORD_CLOSENESS) out.push({ id: `disciple:${d.uid}`, name: d.name });
  if (state.ownSect.founded) out.push({ id: 'sect', name: state.ownSect.name || 'Your sect' });
  return out;
}

export function wordBlocker(state: GameState): string | null {
  if (!lordAsked(state)) return 'No lord of your realm asks for anything.';
  if (lordBeatenThisLife(state)) return 'You have already beaten a lord of your realm in this life.';
  if (lordNod(state)) return 'A lord of your realm has already been answered.';
  if (!vouchers(state).length) return `Nobody can vouch for you yet: a Dao companion at bond level ${WORD_BOND_LEVEL}, a disciple at closeness ${WORD_CLOSENESS}, or a sect you founded.`;
  return null;
}

/** Ask someone to vouch for you to the lords of your realm; the answer comes in LORD_WORD_DAYS. */
export function askForWord(g: GameContext, voucherId: string): boolean {
  const s = g.state;
  const who = vouchers(s).find((v) => v.id === voucherId);
  if (wordBlocker(s) || !who) return false;
  s.lordNods.push({ realm: s.player.realm, by: 'word', readyDay: today(s) + LORD_WORD_DAYS });
  g.log(`🕊️ ${who.name} sends word to the lords of your realm on your behalf. An answer will come in ${LORD_WORD_DAYS} days.`, 'realm');
  g.invalidate();
  return true;
}
