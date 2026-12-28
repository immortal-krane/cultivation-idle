// What has been written for the houses since they were read (waiting.ts): none of it is in the game without its own yes, and with it
// each works as the Steam client would press it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BIDDERS } from '../../data/auction';
import { ITEMS } from '../../data/items';
import { DAY_REAL_SEC } from '../../data/time';
import { BED_PRICE } from '../../data/steamCrafts';
import { UNLOCKS } from '../../data/unlocks';
import { emptyDefs, addDefs } from '../works/defs';
import { moreFaults, type With } from '../works/faults';
import type { More } from '../works/types';
import type { Spot } from '../spots/types';
import * as steam from '../engine';
import type { RoomCame } from '../doorRoom';
import { nextDay, open, setClock, state } from '../tasks/playing';
import { ROOM_DEFS } from './more';
import { homesId, ROOM_BY_ID, roomAt } from './run';
import { READ_KINDS, ROOM_KINDS } from './uses';
import { ADDED, addedDefs, APPROVED_ADDED, withAdded } from './waiting';

const ALL = ADDED.map((a) => a.id), KINDS = withAdded(READ_KINDS, ALL);
const HERBS = 'azureFoothills/cloudrest/herbs/furnace@12#4', BOXES = 'azureFoothills/cloudrest/auction/boxes@12#4', RECORDS = 'azureFoothills/cloudrest/office/records@12#4', EXAM = 'azureFoothills/cloudrest/hall/exam@12#4';
const speak = (id: string) => JSON.parse(steam.speak('room', id)) as RoomCame;
const answer = (id: string, b: string) => JSON.parse(steam.answer('room', id, b)) as RoomCame;
/** The button of this name, and pressing it. */
const find = (c: RoomCame, label: string) => c.page?.buttons.find((b) => b.label === label);
const press = (id: string, label: string) => answer(id, find(speak(id), label)!.id);
const further = (id: string, c: RoomCame, label: string) => answer(id, find(c, label)!.id);
const rich = (stones = 1000) => open('azureFoothills', [], 4, (s) => { s.spiritStones = stones; s.tutorial.announced = UNLOCKS.map((u) => u.key); });
const know = (days: number) => { const st = state(); for (let i = 0; i < days; i++) { speak('azureFoothills/cloudrest/house/door@12#4'); nextDay(); } return st; };

describe('what waits for the owner', () => {
  it('stands in no house without its own yes', () => {
    const now = JSON.stringify([ROOM_KINDS, ROOM_DEFS]);
    for (const a of ADDED.filter((x) => !APPROVED_ADDED.includes(x.id))) {
      for (const [, , act] of a.at) expect(now, a.id).not.toContain(JSON.stringify(act));
      for (const d of Object.values(a.defs ?? {}).flat() as { id: string }[]) expect(now, a.id).not.toContain(`"${d.id}"`);
    }
  });
  it('finds its house and its thing, and is whole', () => {
    for (const a of ADDED) for (const [kind, thing] of a.at) expect(READ_KINDS.find((k) => k.id === kind)?.things.some((x) => x.id === thing), `${a.id}: ${kind}.${thing}`).toBe(true);
    const bad: string[] = [], defs = { ...emptyDefs(), ...addedDefs(ALL) };
    const w: With = { bad: (at, why) => { bad.push(`${at}: ${why}`); }, note: () => {}, asks: () => {}, task: () => undefined, places: new Set(), events: new Set(), defs };
    moreFaults({ id: '', ...defs } as unknown as More, { id: '', people: [], things: [] } as unknown as Spot, w);
    expect(bad).toEqual([]);
    expect(JSON.stringify(ADDED)).not.toMatch(/—| – |[A-Za-z]'[A-Za-z]|TODO/);
  });
});

describe('with a yes', () => {
  let undo = () => {};
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); undo = addDefs({ ...ROOM_DEFS, ...Object.fromEntries(Object.entries(addedDefs(ALL)).map(([k, v]) => [k, [...ROOM_DEFS[k as keyof typeof ROOM_DEFS], ...v]])) }); for (const k of KINDS) ROOM_BY_ID.set(k.id, k); rich(); });
  afterEach(() => { undo(); for (const k of KINDS) ROOM_BY_ID.delete(k.id); vi.useRealTimers(); });

  it('a stranger hires the furnace for a day, pays once, and pays again tomorrow', () => {
    const HIRE = 'Hire the furnace for a day', had = state().spiritStones;
    expect(find(speak(HERBS), 'Work at the furnace')!.can).toBe(false);
    const page = press(HERBS, HIRE);
    expect(page.bench).toBeFalsy();
    expect(further(HERBS, page, `Hire it, ${3 * BED_PRICE} spirit stones`).bench).toBe('alchemy');
    expect(state().spiritStones).toBe(had - 3 * BED_PRICE);
    expect(press(HERBS, HIRE).bench).toBe('alchemy');
    expect(state().spiritStones).toBe(had - 3 * BED_PRICE);
    nextDay();
    expect(press(HERBS, HIRE).bench).toBeFalsy();
  });
  it('the furnace is not hired with an empty purse, and not offered to whoever is known', () => {
    rich(3);
    const page = press(HERBS, 'Hire the furnace for a day');
    expect(page.page!.buttons[0].can).toBe(false);
    expect(answer(HERBS, page.page!.buttons[0].id).bench).toBeFalsy();
    expect(state().spiritStones).toBe(3);
    know(6);
    expect(roomAt(HERBS) && homesId(roomAt(HERBS)!)).toBeTruthy();
    expect(find(speak(HERBS), 'Hire the furnace for a day')).toBeUndefined();
    expect(find(speak(HERBS), 'Work at the furnace')!.can).toBe(true);
  });
  it('a permit is lent to whoever is known, and opens the shelf behind the curtain', () => {
    expect(find(speak(RECORDS), 'Ask for a permit')!.can).toBe(false);
    know(3);
    const shelf = () => JSON.stringify(further(RECORDS, further(RECORDS, press(RECORDS, 'Go to the closed shelf'), 'Choose a floor'), 'Behind the curtain').page);
    const before = shelf();
    const c = further(RECORDS, further(RECORDS, press(RECORDS, 'Ask for a permit'), 'A permit for the closed shelf'), 'Borrow it');
    expect(c.page).toBeTruthy();
    expect(state().kept.world.loans.map((x) => x.thing)).toContain('house.shelfPermit');
    expect(before).toContain('With a permit');
    expect(shelf()).toContain('The Case of the Moved Well');
    for (let i = 0; i < 6; i++) nextDay();
    further(RECORDS, further(RECORDS, press(RECORDS, 'Ask for a permit'), 'A permit for the closed shelf'), 'Give it back');
    expect(shelf()).toContain('With a permit');
  });
  it('the lots of the sale are looked at without a bid, and a better eye is told more', () => {
    const sale = (right: number) => open('azureFoothills', [], 4, (s) => {
      s.kept.world.eyes['azureFoothills:room.cloudrest.auction.house.lots'] = { right, seen: 0, day: 0, today: 0 };
      s.spiritStones = 1000; s.tutorial.announced = UNLOCKS.map((u) => u.key);
      const today = Math.floor(s.time.worldSec / DAY_REAL_SEC), rivals = [{ id: BIDDERS[0].id, purse: 1e6, interest: 5, out: false }];
      const lot = (uid: number, defId: string, qty: number) => ({ uid, kind: 'item' as const, defId, qty, bid: 1, leader: null, rivals, settled: false, outcome: null });
      s.auction = { ...s.auction, number: 4, openedDay: today, nextDay: today + 7, townId: 'cloudrest', nextLotUid: 20, lots: [lot(11, 'spirit_grass', 5), lot(12, 'qi_gathering_pill', 1)] };
    });
    sale(0);
    const lots = press(BOXES, 'Go round the lots of this sale').page!.buttons.filter((b) => b.id.includes('look:'));
    expect(lots.length).toBe(2);
    const had = [state().spiritStones, JSON.stringify(state().auction)];
    const notes = () => answer(BOXES, lots[0].id).page!.notes;
    expect(notes()).toEqual(['With a better eye you would see more. It is practised at the other tables here.']);
    expect([state().spiritStones, JSON.stringify(state().auction)]).toEqual(had);
    sale(1000);
    expect(notes()).toEqual([`A shop would give ${5 * ITEMS.spirit_grass.sellPrice} spirit stones for it.`, expect.stringContaining('has come back to it three times.'), 'The bid is still below what a shop would give.']);
  });
  it('a family asks whoever it knows to supper, in the evening and once a day', () => {
    const at = (hour: number, thing = 'home/door') => `azureFoothills/cloudrest/${thing}@${hour}#4`, STAY = 'Stay to supper';
    expect(find(speak(at(18)), STAY)!.can).toBe(false);
    know(6);
    expect(find(speak(at(12)), STAY)).toMatchObject({ can: false, under: expect.stringContaining('when it gets dark') });
    const had = state().spiritStones;
    expect(press(at(18), STAY).page!.text[0].length).toBeGreaterThan(100);
    expect(state().spiritStones).toBe(had);
    for (const thing of ['home/door', 'farm/table']) expect(find(speak(at(19, thing)), STAY)!.can, thing).toBe(false);
    nextDay();
    expect(find(speak(at(18, 'farm/table')), STAY)!.can).toBe(true);
  });
  it('of the four plays the one of the season is given, act by act to its end', () => {
    const STAGE = 'azureFoothills/cloudrest/teahouse/stage@18#4', NEXT = 'Drink your tea, and wait for the next act';
    let c = press(STAGE, 'Watch the piece that is being given');
    const title = c.page!.title, acts = [c.page!.text[0]];
    while (find(c, NEXT)) { c = further(STAGE, c, NEXT); acts.push(c.page!.text[0]); }
    expect([c.page!.title, acts.map((a) => a.split(' act.')[0])]).toEqual([title, ['First', 'Second', 'Third']]);
    const seen = new Set([title]);
    for (let i = 0; i < 400 && seen.size < 4; i++) { nextDay(); seen.add(press(STAGE, 'Watch the piece that is being given').page!.title); }
    expect(seen.size).toBe(4);
  });
  it('a question lies on the tea table, and an elder stops only for a member', () => {
    expect(press('azureFoothills/cloudrest/teahouse/tea@12#4', 'Take the chair by the wall').page!.title).toBe('The question on the table');
    expect(find(speak('azureFoothills/cloudrest/sect/mat@12#4'), 'Wait for the elder')?.can ?? false).toBe(false);
  });
  it('two teachers more sit in the hall, each with a page of their own', () => {
    expect(['Sit down with the flag woman', 'Sit down with the letter writer'].map((l) => press(EXAM, l).page!.title)).toEqual(['The hour with the flag woman', 'The hour with the letter writer']);
  });
});
