import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Near, Page } from './page';
import { BIDDERS, consignmentValue, CONSIGN_SLOTS, LOT_POOL, minimumRaise } from '../data/auction';
import { ITEM_LIST, ITEMS } from '../data/items';
import { DAY_REAL_SEC } from '../data/time';
import { FINDABLE_TREASURES } from '../data/treasures';
import { upgradeRaw } from '../engine/save';
import type { AuctionLotState, GameState } from '../engine/state';

// The auction hall, pressed as the client presses it.

const HALL = 'azureFoothills|auctioneer|5';
const speak = (id = HALL) => JSON.parse(steam.speak('towns', id)) as Came;
const answer = (button: string) => JSON.parse(steam.answer('towns', HALL, button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const today = (s: GameState) => Math.floor(s.time.worldSec / DAY_REAL_SEC);

/** A lot with one rival who would pay anything, or with nobody against them. */
const lot = (uid: number, defId: string, fought: boolean, more: Partial<AuctionLotState> = {}): AuctionLotState => ({
  uid, kind: 'item', defId, qty: 1, bid: 1000, leader: null, settled: false, outcome: null,
  rivals: fought ? [{ id: BIDDERS[0].id, purse: 1e12, interest: 1e6, out: false }] : [], ...more,
});
const CALM = 'spirit_grass';
const TREASURE = FINDABLE_TREASURES[0].id;

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 3;
  s.player.stage = 1;
  s.spiritStones = 100_000;
  s.auction = { ...s.auction, number: 4, openedDay: today(s), nextDay: today(s) + 7, townId: 'cloudrest', nextLotUid: 20, consignments: [], renown: 0, lots: [lot(11, CALM, false), lot(12, 'qi_gathering_pill', true, { qty: 3 }), lot(13, TREASURE, true, { kind: 'treasure' })] };
  change(s);
  reopen(s);
}
function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const go = (page: Page | null, start: string) => answer(press(page, start).id).page!;
/** Every page that can be shown without bidding, letting go or handing over, walked to the end. */
function walk(first: Page): Page[] {
  const pages: Page[] = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || /^(bid|leave|hand)\b/.test(b.id)) continue;
    seen.add(b.id);
    const page = answer(b.id).page!;
    pages.push(page);
    queue.push(...page.buttons);
  }
  return pages;
}
const check = (pages: Page[]) => {
  for (const p of pages) {
    expect(p.title).not.toBe('');
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(new Set(ids(p)).size, p.title).toBe(p.buttons.length);
    expect(ids(p).some((id) => id.startsWith('>')), p.title).toBe(false);
    expect(words(p)).not.toMatch(/undefined|NaN|\[object|—|\p{Extended_Pictographic}/u);
  }
};

describe('the auction hall in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('wins a lot nobody else wants for the bid, once', () => {
    open();
    const home = speak().page!;
    expect(home.notes.join(' ')).toContain('The hall is open');
    expect(ids(home).slice(0, 3)).toEqual(['lot:11', 'lot:12', 'lot:13']);
    const page = go(home, 'lot:11');
    const bid = press(page, 'bid:11:');
    expect(bid.id).toBe('bid:11:1000');
    const before = state();
    const won = answer(bid.id);
    expect(won.toast).toContain(`You win ${ITEMS[CALM].name}`);
    const after = state();
    expect(after.spiritStones).toBe(before.spiritStones - 1000);
    expect(after.bank[CALM]).toBe((before.bank[CALM] ?? 0) + 1);
    expect(after.auction.lotsWon).toBe(before.auction.lotsWon + 1);
    // Pressed again, it is gone: nothing more is paid or given.
    for (const id of [bid.id, 'lot:11', 'pass:11', 'leave:11']) answer(id);
    expect(state().spiritStones).toBe(after.spiritStones);
    expect(state().bank).toEqual(after.bank);
    expect(go(speak().page, 'gone').text[0]).toBe(`${ITEMS[CALM].name}: Yours, for 1,000 spirit stones.`);
    const kept = upgradeRaw(JSON.parse(steam.row('')), 'cloud');
    expect(kept.auction.lots[0].settled).toBe(true);
    expect(kept.bank[CALM]).toBe(after.bank[CALM]);
  });

  it('is answered by the room, and costs nothing until the hammer falls', () => {
    open();
    const first = answer('bid:12:1500');
    expect(first.toast).toBe(`${BIDDERS[0].name} raises to 1,650.`);
    expect(first.page!.notes[0]).toBe(`The bid stands at 1,650 spirit stones, held by ${BIDDERS[0].name}.`);
    expect(state().spiritStones).toBe(100_000);
    // The same press again is under what the house takes now.
    const before = state().auction.lots;
    answer('bid:12:1500');
    expect(state().auction.lots).toEqual(before);
    expect(press(first.page, 'bid:12:').id).toBe(`bid:12:${minimumRaise(1650)}`);
  });

  it('takes no bid it should not, and changes nothing for one', () => {
    open((s) => (s.spiritStones = 1200));
    const before = state();
    const page = answer('lot:11').page!;
    expect(ids(page).filter((id) => id.startsWith('bid'))).toEqual(['bid:11:1000']);
    for (const id of ['bid:11:999', 'bid:11:NaN', 'bid:11:', 'bid:11', 'bid:11:-5', 'bid:11:Infinity', 'bid:11:5000', 'bid:99:1000', 'bid:toString:1000', 'bid::1000', 'lot:NaN', 'pass:', 'leave:99', 'leave', 'nonsense', '']) expect(answer(id).page, id).not.toBeNull();
    expect(state().auction).toEqual(before.auction);
    expect(state().spiritStones).toBe(1200);
    open((s) => (s.spiritStones = 10));
    expect(press(answer('lot:11').page, 'bid:')).toMatchObject({ can: false, under: 'More than you have.' });
  });

  it('lets a lot go only after asking', () => {
    open((s) => (s.auction.lots[1].leader = BIDDERS[1].id));
    const ask = go(answer('lot:12').page, 'pass:12');
    expect(ask.text[0]).toContain(`${BIDDERS[1].name} takes it for 1,000 spirit stones`);
    expect(state().auction.lots[1].settled).toBe(false);
    const gone = answer(press(ask, 'leave:12').id);
    expect(gone.toast).toContain(`${BIDDERS[1].name} takes`);
    expect(ids(gone.page!)).not.toContain('lot:12');
    expect(state().auction.lots[1].settled).toBe(true);
    expect(state().spiritStones).toBe(100_000);
  });

  it('lets the hammer fall on a lot they lead, for the bid they made', () => {
    open((s) => (s.auction.lots[1].leader = 'you'));
    const ask = go(answer('lot:12').page, 'pass:12');
    expect(ask.text[0]).toContain('it is yours for 1,000 spirit stones');
    answer(press(ask, 'leave:12').id);
    expect(state().auction.lots[1]).toMatchObject({ settled: true, leader: 'you' });
    expect(state().spiritStones).toBe(99_000);
  });

  it('hands goods to the house for what the website pays, and leaves out what it refuses', () => {
    open((s) => {
      s.bank = { [CALM]: 25, qi_gathering_pill: 2 };
      s.locked = ['qi_gathering_pill'];
    });
    const give = go(speak().page, 'give');
    expect(ids(give).filter((id) => id.startsWith('offer'))).toEqual([`offer:All:0:${CALM}`]);
    const offer = go(give, 'offer:');
    expect(ids(offer).filter((id) => id.startsWith('hand')).map((id) => id.split(':')[1])).toEqual(['1', '10', '25']);
    const pays = consignmentValue(ITEMS[CALM].sellPrice, 10);
    const before = state();
    const given = answer(press(offer, 'hand:10:').id);
    expect(given.toast).toContain('You consign 10×');
    expect(given.page!.notes[0]).toContain('With the house: 10');
    expect(state().bank[CALM]).toBe(15);
    expect(state().spiritStones).toBe(before.spiritStones);
    expect(state().auction.consignments).toEqual([{ itemId: CALM, qty: 10, payout: pays, readyAt: 5 }]);
    const kept = state().auction.consignments;
    for (const id of [`hand:16:All:0:${CALM}`, `hand:0:All:0:${CALM}`, `hand:-1:All:0:${CALM}`, `hand:1.5:All:0:${CALM}`, `hand:NaN:All:0:${CALM}`, 'hand:1:All:0:qi_gathering_pill', 'hand:1:All:0:toString', 'hand:1:All:0:', 'offer:All:0:__proto__', 'give:nothing:9']) expect(answer(id).page, id).not.toBeNull();
    expect(state().auction.consignments).toEqual(kept);
    expect(state().bank[CALM]).toBe(15);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').auction.consignments).toEqual(kept);
    // Four lots and no more.
    for (let i = 0; i < 6; i++) answer(`hand:1:All:0:${CALM}`);
    expect(state().auction.consignments.length).toBe(CONSIGN_SLOTS);
    expect(state().bank[CALM]).toBe(15 - (CONSIGN_SLOTS - 1));
    expect(answer('give').page!.notes).toContain('The house will hold no more for you.');
  });

  it('holds only the board of this town: one called elsewhere is neither shown nor bid on', () => {
    open((s) => (s.auction.townId = 'cinderforge'));
    const before = state();
    const home = speak().page!;
    expect(home.notes[0]).toMatch(/^This board is called in Cinderforge/);
    expect(ids(home)).toEqual(['give', 'name']);
    for (const id of ['lot:11', 'bid:11:1000', 'leave:11', `hand:1:All:0:${CALM}`]) answer(id);
    expect(state().auction).toEqual(before.auction);
    // And a town with no hall has no auctioneer to ask.
    expect((JSON.parse(steam.beside('towns', 'blackwindMarsh|auctioneer|5')) as Near).line).not.toBe('Ask what goes under the hammer');
  });

  it('says when a shut hall opens, sells nothing till then, and opens with a board of the engine’s own', () => {
    open((s) => (s.auction = { ...s.auction, openedDay: today(s) - 4, nextDay: today(s) + 1, lots: [] }));
    const home = speak().page!;
    expect(home.notes[0]).toContain('The hall is shut. The auctioneer opens the doors in a day of the world');
    expect(ids(home)).toEqual(['give', 'name']);
    answer('bid:11:1000');
    expect(state().spiritStones).toBe(100_000);
    const s = state();
    s.auction.nextDay = today(s);
    s.auction.consignments = [{ itemId: CALM, qty: 1, payout: 77, readyAt: 5 }];
    reopen(s);
    const had = state().spiritStones;
    vi.setSystemTime(Date.now() + 2000);
    steam.tick();
    const board = speak().page!;
    expect(ids(board).filter((id) => id.startsWith('lot:')).length).toBeGreaterThan(3);
    expect(state().spiritStones - had).toBeGreaterThanOrEqual(77);
    expect(state().auction.consignments).toEqual([]);
    check(walk(board));
  });

  it('has pages that fit the screen and say everything in letters', () => {
    open((s) => {
      s.bank = Object.fromEntries(ITEM_LIST.filter((i) => i.sellPrice > 0).map((i) => [i.id, 12]));
      s.auction.lots = [...s.auction.lots, ...LOT_POOL.slice(0, 4).map((l, i) => lot(30 + i, l.id, true, { kind: l.kind, qty: l.qty })), lot(40, CALM, false, { settled: true, outcome: `${ITEMS[CALM].name} goes unsold.` })];
      s.auction.renown = 60;
    });
    const pages = walk(speak().page!);
    check(pages);
    expect(pages.length).toBeGreaterThan(300);
    // Every lot there is, on its own page.
    for (let i = 0; i < LOT_POOL.length; i += 8) {
      const s = state();
      s.auction.lots = LOT_POOL.slice(i, i + 8).map((l, j) => lot(100 + i + j, l.id, true, { kind: l.kind, qty: l.qty }));
      reopen(s);
      const home = speak().page!;
      check([home, ...ids(home).filter((id) => id.startsWith('lot:')).map((id) => answer(id).page!)]);
      expect(ids(home).filter((id) => id.startsWith('lot:')).length).toBe(s.auction.lots.length);
    }
  }, 300_000);
});
