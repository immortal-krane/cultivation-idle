import { ENVELOPE_WAGERS, FEED_BY_REALM, GIFT_BY_KIND, GIFTS_OPENED_PER_DAY, LETTER_LINES, LETTER_LUCK, type GiftKind } from '../../data/gifts';
import { ITEM_LIST, ITEMS } from '../../data/items';
import { REALMS } from '../../data/realms';
import { wagerFor } from '../../data/stele';
import { addStat, type GameContext, type GameState, earnStones } from '../state';
import { addItem } from './inventory';
import { localDateKey } from './time';
import { amount } from '../numText';

// Gifts between friends (data/gifts.ts): what one holds for the cultivator who opens it. The
// server keeps only the kind; everything here is decided from the receiver's own realm.

/** What a gift holds for this cultivator: spirit stones, or an item and how many. */
export function giftContents(state: GameState, kind: GiftKind): { stones: number; itemId: string | null; qty: number } {
  const realm = state.player.realm;
  const hp = REALMS[realm].stats.hp;
  /** The best of a kind that suits the realm: the most healing that would not overflow three times its vitality. */
  const best = (fits: (id: string) => boolean, heal: (id: string) => number) => {
    const all = ITEM_LIST.filter((i) => !i.baseId && fits(i.id)).sort((a, b) => heal(a.id) - heal(b.id));
    return [...all].reverse().find((i) => heal(i.id) <= hp * 3)?.id ?? all[0]?.id ?? null;
  };
  switch (kind) {
    case 'envelope':
      return { stones: Math.round(wagerFor(realm) * ENVELOPE_WAGERS), itemId: null, qty: 0 };
    case 'pill':
      return { stones: 0, itemId: best((id) => ITEMS[id].category === 'pill' && (ITEMS[id].pill?.heal ?? 0) > 0, (id) => ITEMS[id].pill!.heal!), qty: 3 };
    case 'feast':
      return { stones: 0, itemId: best((id) => ITEMS[id].category === 'food' && !!ITEMS[id].food && !id.startsWith('fest_'), (id) => ITEMS[id].food!.heal), qty: 2 };
    case 'feed':
      return { stones: 0, itemId: FEED_BY_REALM[Math.min(FEED_BY_REALM.length - 1, Math.floor(realm / 2))], qty: 5 };
    case 'letter':
      return { stones: 0, itemId: null, qty: 0 };
  }
}

/** How many more gifts can be opened today. */
export function giftsLeftToday(state: GameState, now: number): number {
  const g = state.online.gifts;
  return GIFTS_OPENED_PER_DAY - (g.day === localDateKey(now) ? g.opened : 0);
}

/** Open a gift from a friend: what it holds, by your realm. Call only once the server has marked it opened. */
export function receiveGift(ctx: GameContext, kind: GiftKind, line: number, from: string, now: number): string {
  const s = ctx.state;
  const g = s.online.gifts;
  const today = localDateKey(now);
  if (g.day !== today) {
    g.day = today;
    g.opened = 0;
  }
  g.opened++;
  addStat(s, 'giftsReceived');
  const c = giftContents(s, kind);
  let said: string;
  if (kind === 'letter') {
    s.buffs = s.buffs.filter((b) => b.id !== 'friendsLetter');
    s.buffs.push({ id: 'friendsLetter', name: 'A Friend’s Letter', kind: 'pill', modifiers: [{ key: 'luckFlat', value: LETTER_LUCK }], remainingSec: 3600 });
    said = `${from} writes: “${LETTER_LINES[line] ?? LETTER_LINES[0]}”`;
  } else if (c.stones) {
    earnStones(s, c.stones, 'Friends’ gifts');
    said = `${from} sends a red envelope: ${amount(c.stones)} spirit stones.`;
  } else {
    addItem(s, c.itemId!, c.qty);
    said = `${from} sends ${GIFT_BY_KIND[kind].name.toLowerCase()}: ${c.qty} ${ITEMS[c.itemId!].name}.`;
  }
  ctx.log(`🎁 ${said}`, 'loot');
  ctx.invalidate();
  return said;
}

/** A gift sent: counted, for the achievement. */
export function giftSent(ctx: GameContext): void {
  addStat(ctx.state, 'giftsSent');
  ctx.invalidate();
}
