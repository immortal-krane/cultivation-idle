// What has been written for the houses since they were read (waiting.ts): none of it is in the game without its own yes, and with it
// each works as the Steam client would press it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BIDDERS } from '../../data/auction';
import { ITEMS } from '../../data/items';
import { SKILL_ACTIONS } from '../../data/skills';
import { DAY_REAL_SEC } from '../../data/time';
import { TEAS } from '../../data/settlements';
import { BED_PRICE } from '../../data/steamCrafts';
import { UNLOCKS } from '../../data/unlocks';
import { emptyDefs, addDefs } from '../works/defs';
import { moreFaults, type With } from '../works/faults';
import type { More } from '../works/types';
import type { Spot } from '../spots/types';
import * as steam from '../engine';
import type { RoomCame } from '../doorRoom';
import { nextDay, open, reopen, setClock, state } from '../tasks/playing';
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
    // A shop sells the houses' own books, which are known beside the new ones.
    const known = { ...defs, writings: [...ROOM_DEFS.writings, ...defs.writings] };
    const w: With = { bad: (at, why) => { bad.push(`${at}: ${why}`); }, note: () => {}, asks: () => {}, task: () => undefined, places: new Set(), events: new Set(), defs: known };
    moreFaults({ id: '', ...defs } as unknown as More, { id: '', people: [], things: [] } as unknown as Spot, w);
    expect(bad).toEqual([]);
    expect(JSON.stringify(ADDED)).not.toMatch(/—| – |[A-Za-z]'[A-Za-z]|TODO/);
  });
});

describe('with a yes', () => {
  let undo = () => {};
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); undo = addDefs({ ...ROOM_DEFS, ...Object.fromEntries(Object.entries(addedDefs(ALL)).map(([k, v]) => [k, [...ROOM_DEFS[k as keyof typeof ROOM_DEFS], ...v]])) }); for (const k of KINDS) ROOM_BY_ID.set(k.id, k); rich(); });
  afterEach(() => { undo(); for (const k of KINDS) ROOM_BY_ID.delete(k.id); vi.useRealTimers(); });

  it('the paper maker sells books, each of them a real one and whole', () => {
    const ROPES = 'azureFoothills/cloudrest/paperShop/ropes@12#4', had = state().spiritStones;
    const shop = press(ROPES, 'Look at the books he sells');
    const plank = further(ROPES, shop, 'Look along the shelves');
    expect(plank.page!.sub + plank.page!.title).toContain('Books, copied fair');
    const first = plank.page!.buttons.find((b) => b.id.includes('book:'))!;
    const one = answer(ROPES, first.id), buy = one.page!.buttons.find((b) => b.label.startsWith('Buy it'))!;
    expect(answer(ROPES, buy.id).toast).toBe('It is yours, and can be read anywhere.');
    expect(state().kept.world.shelf.copied).toHaveLength(1);
    expect(state().spiritStones).toBeLessThan(had);
    const all = addedDefs(['bookStall']).libraries![0].floors[0].books;
    for (const id of all) expect(answer(ROPES, first.id.replace(/book:.*/, `book:${id}`)).page!.buttons.some((b) => b.label.startsWith('Buy it') || b.label === 'Read it again' || b.label.startsWith('Read')), id).toBe(true);
    for (const id of all.slice(1)) expect(answer(ROPES, first.id.replace(/book:.*/, `book:${id}`)).page!.buttons.some((b) => b.label.startsWith('Buy it')), id).toBe(true);
  });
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
  it('each dish of a season is ordered in that season only, and fetched in any', () => {
    const STALL = `azureFoothills/cloudrest/stallSteamers/${ADDED.find((a) => a.id === 'seasonDishes')!.at[0][1]}@12#4`;
    const open4 = () => speak(STALL).page!.buttons.filter((b) => /^Order from the/.test(b.label) && b.can).map((b) => b.label);
    open('azureFoothills', [], 4, (s) => { s.spiritStones = 1e6; s.tutorial.announced = UNLOCKS.map((u) => u.key); for (const m of addedDefs(ALL).makers!) for (const x of m.makes) for (const [id] of x.uses) s.bank[id] = 100; });
    const [first] = open4();
    expect(open4()).toEqual([first]);
    const list = press(STALL, first), dish = list.page!.buttons.find((b) => b.id.includes('pick:'))!, order = answer(STALL, dish.id).page!.buttons[0];
    expect(order.can, order.under).toBe(true);
    answer(STALL, order.id);
    expect(state().kept.world.orders.length).toBe(1);
    const seen = new Set<string>();
    for (let i = 0; i < 400 && seen.size < 4; i++) { nextDay(); for (const l of open4()) seen.add(l); }
    expect(seen.size).toBe(4);
    for (let i = 0; i < 400 && open4().length < 2; i++) nextDay();
    expect(further(STALL, press(STALL, first), 'Fetch it').toast).toContain('You fetch');
    expect(state().kept.world.orders.length).toBe(0);
  }, 60_000);
  it('what is made from hand to hand asks for the level at which one could make it, and for no less', () => {
    const ways = Object.values(SKILL_ACTIONS), low: string[] = [];
    for (const m of addedDefs(ALL).makers!) for (const x of m.makes) {
      const way = ways.find((a) => a.outputs?.some((o) => o.itemId === x.what && (o.qty ?? 1) === x.n))!, wants = ADDED.flatMap((a) => a.at).map(([, , act]) => act).find((a) => a.is === 'use' && a.work.is === 'order' && a.work.maker === m.id)!.wants;
      if (JSON.stringify((way.inputs ?? []).map((i) => [i.itemId, i.qty]).sort()) !== JSON.stringify([...x.uses].sort())) low.push(`${x.what}: other goods`);
      if (wants?.skill && (wants.skill.id !== way.skill || wants.skill.level < way.level)) low.push(`${x.what}: level ${way.level}`);
    }
    expect(low).toEqual([]);
    for (const [kind, thing, act] of ADDED.find((a) => a.id === 'craftToCraft')!.at) expect(find(speak(`azureFoothills/cloudrest/${kind}/${thing}@12#4`), act.label!)).toMatchObject({ can: false, under: act.wants!.not });
  });
  it('five sorts of cavern have a seat of their own', () => {
    const seats = ['mine', 'hermit', 'den', 'tomb', 'ruin', 'cave'].map((use) => speak(`azureFoothills/cloudrest/${use}/mat@12#4`).page!.buttons.map((b) => b.label).join());
    expect(new Set(seats).size).toBe(6);
  });
  it('no page grows longer than eight buttons, and no two of them are called the same', () => {
    const long: string[] = [];
    for (const a of ADDED) for (const [kind, thing, act] of a.at) for (const use of act.uses ?? [kind]) for (const hour of [12, 18]) {
      const labels = speak(`azureFoothills/cloudrest/${use}/${thing}@${hour}#4`).page!.buttons.map((b) => b.label);
      if (labels.length > 8 || new Set(labels).size < labels.length || labels.some((l) => l.length > 42)) long.push(`${use}.${thing}: ${labels.length} ${labels.join(' | ')}`);
    }
    expect([...new Set(long)]).toEqual([]);
  });
  it('two teachers more sit in the hall, each with a page of their own', () => {
    expect(['Sit down with the flag woman', 'Sit down with the letter writer'].map((l) => press(EXAM, l).page!.title)).toEqual(['The hour with the flag woman', 'The hour with the letter writer']);
  });
  it('a shrine gives one blessing a day, worth a village tea, in the place of a meal', () => {
    const at = 'azureFoothills/cloudrest/shrine/figure@12#4', other = 'willowmere/reeds/shrine/figure@12#4', tea = TEAS.find((x) => x.tier === 'village')!;
    rich();
    const st = state();
    st.buffs.push({ id: 'meal', name: 'A great feast', kind: 'pill', modifiers: [], remainingSec: 3000 });
    reopen(st);
    const page = press(at, 'Ask for a blessing');
    expect(page.page!.notes.join(' ')).toContain('A great feast');
    expect(state().buffs.find((b) => b.id === 'meal')!.name).toBe('A great feast'); // looking takes nothing away
    further(at, page, 'Ask for it');
    expect(state().buffs.filter((b) => b.id === 'meal')).toEqual([expect.objectContaining({ name: 'A Following Wind', modifiers: tea.modifiers, remainingSec: tea.durationSec })]);
    expect(find(speak(at), 'Ask for a blessing')!.can).toBe(false);
    expect(speak(other).page?.buttons.find((b) => b.label === 'Ask for a blessing')?.can ?? false).toBe(false);
    nextDay();
    expect(find(speak(at), 'Ask for a blessing')!.can).toBe(true);
    const ranked = state();
    ranked.legacy.seasonal = true;
    reopen(ranked);
    expect(find(speak(at), 'Ask for a blessing')!.can).toBe(false);
  });
});
