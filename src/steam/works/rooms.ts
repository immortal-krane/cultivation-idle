// The pages of an inn (data/steamWorks.ts, InnDef): its rooms, the one they have, and the guest book. The rules are
// engine/systems/world/stay.ts, and the sleep is the bed's own (engine/systems/steamHome.ts).
import type { InnDef, RoomDef } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { RANKED } from '../../engine/systems/blessing';
import { hasRoom, hireRoom, hireWhy, roomPrice, sleepInRoom, stayNow } from '../../engine/systems/world/stay';
import { purse, stones } from '../doorAuction';
import { button, came, chronicled, type Came, type Page } from '../page';
import type { Ask } from '../spots/types';
import { DEF } from './defs';
import { meets } from './dwell';
import { keyOf, type Ctx, type Handler } from './registry';

type Inn = InnDef<Ask>;
/** So many entries of the guest book on a page. */
const ENTRIES = 2;
const home = button('home', 'Back to the rooms');
/** A room that is not for them is not spoken of. One they have paid for stays theirs. */
const open = (s: GameState, c: Ctx, inn: Inn): RoomDef<Ask>[] => inn.rooms.filter((r) => hasRoom(s, keyOf(c, inn), r.id) || meets(s, c, r.when));

function innPage(s: GameState, c: Ctx, inn: Inn): Page {
  const key = keyOf(c, inn);
  return {
    title: inn.name, sub: '', text: [], notes: purse(s),
    buttons: [
      ...open(s, c, inn).map((r) => (hasRoom(s, key, r.id) ? button(`room:${r.id}`, r.name, 'Yours until tomorrow') : button(`room:${r.id}`, r.name, stones(roomPrice(r))))),
      ...(inn.book.length ? [button('book:0', 'Read the guest book')] : []),
    ],
  };
}
function roomPage(s: GameState, c: Ctx, inn: Inn, r: RoomDef<Ask>): Page {
  const key = keyOf(c, inn), mine = hasRoom(s, key, r.id), had = stayNow(s), why = hireWhy(s, key, r, meets(s, c, r.when));
  return {
    title: r.name, sub: mine ? 'Yours until tomorrow.' : '', text: [r.says], notes: mine ? [] : [...purse(s), ...(r.quiet ? ['It is quiet enough to cultivate in.'] : []), ...(had ? ['You would give up the room you have now.'] : [])],
    buttons: [
      ...(mine ? [button(`sleep:${r.id}`, 'Sleep until the morning'), ...(r.quiet ? [button(`sit:${r.id}`, 'Sit down and cultivate')] : [])] : [button(`hire:${r.id}`, `Take it, ${stones(roomPrice(r))}`, why ?? '', !why)]),
      home,
    ],
  };
}
function bookPage(inn: Inn, n: number): Page {
  const pages = Math.max(1, Math.ceil(inn.book.length / ENTRIES)), at = Math.min(Math.max(0, Math.floor(n) || 0), pages - 1);
  return {
    title: 'The guest book', sub: `Page ${at + 1} of ${pages}`, text: inn.book.slice(at * ENTRIES, (at + 1) * ENTRIES), notes: [],
    buttons: [...(at + 1 < pages ? [button(`book:${at + 1}`, 'Turn the page')] : []), ...(at ? [button(`book:${at - 1}`, 'Turn back a page')] : []), home],
  };
}
/** Sleep in it, or say why not. */
function sleep(g: Game, key: string, room: string): Came | null {
  const up: { hour: number | null } = { hour: null };
  const toast = chronicled(g, () => { up.hour = g.world((e) => sleepInRoom(e, key, room))?.hour ?? null; });
  return up.hour === null ? null : came({ toast: toast || 'You slept well, and it is morning.', wakes: up.hour });
}

export const rooms: Handler<'rooms'> = {
  button: (g, c, w) => {
    const s = g.state, inn = DEF.inns.get(w.inn);
    if (!inn) return { label: '', hide: true };
    return { label: 'Ask about a room', under: stayNow(s)?.inn === keyOf(c, inn) ? 'You have one here until tomorrow' : '', why: s.legacy.seasonal ? RANKED : null };
  },
  press: (g, c, w, inner) => {
    const s = g.state, inn = DEF.inns.get(w.inn);
    if (!inn) return came({});
    const key = keyOf(c, inn), [verb = '', x = ''] = (inner ?? '').split(':');
    if (verb === 'book' && inn.book.length) return came({ page: bookPage(inn, Number(x)) });
    const r = open(s, c, inn).find((q) => q.id === x);
    if (!r) return came({ page: innPage(s, c, inn) });
    if (verb === 'hire') {
      const why = hireWhy(s, key, r, meets(s, c, r.when));
      const ok = !why && g.world((e) => hireRoom(e, key, r, meets(s, c, r.when)));
      return came({ toast: why ?? (ok ? 'The key is warm from somebody’s pocket. The room is yours until tomorrow.' : ''), page: roomPage(s, c, inn, r) });
    }
    if (verb === 'sleep') return sleep(g, key, r.id) ?? came({ toast: s.combat ? 'Not in the middle of a fight.' : 'The room is not yours any more.', page: roomPage(s, c, inn, r) });
    if (verb === 'sit' && r.quiet && hasRoom(s, key, r.id)) {
      // The client seats them; the page goes, as on the quiet seats.
      if (s.action?.type !== 'meditate') g.meditate();
      return came({ sits: true, toast: 'You shut the door. After a while you hear nothing but your own breath.' });
    }
    return came({ page: roomPage(s, c, inn, r) });
  },
};
