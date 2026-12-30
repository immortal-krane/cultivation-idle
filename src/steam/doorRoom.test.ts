// What the things in an ordinary building answer (rooms/), as the Steam client asks. The words are drafts and are put into the
// game here for the test only; how they are written is checked as well.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REGION_MAP_BY_ID } from '../data/map';
import type { RoomCame } from './doorRoom';
import { HEARSAY, RUMOUR_OF } from './living/run';
import * as steam from './engine';
import type { Near } from './page';
import { CALLED, homesId, isIn, kindOf, pick, rightOf, ROOM_BY_ID, roomAt, sayOf } from './rooms/run';
import type { RoomAct, RoomKind, RoomThing } from './rooms/types';
import { ROOM_KINDS } from './rooms/uses';
import { nextDay, open, setClock, state } from './tasks/playing';

const near = (id: string) => JSON.parse(steam.beside('room', id)) as Near;
const speak = (id: string) => JSON.parse(steam.speak('room', id)) as RoomCame;
const answer = (id: string, button: string) => JSON.parse(steam.answer('room', id, button)) as RoomCame;
const labels = (c: RoomCame) => (c.page?.buttons ?? []).map((b) => b.label);
const rich = (land: string, stones = 5000) => open(land, [], 4, (s) => { s.spiritStones = stones; s.tutorial.announced.push('world', 'sect', 'skill:cuisine', 'skill:mining', 'skill:farming'); });

/** The building a thing is asked for in: its kind's own, or the first it names when it stands in none of that kind (the posts, in a mine). */
const houseOf = (k: RoomKind, x: RoomThing) => (isIn({ land: x.lands?.[0] ?? '', use: k.id }, x) ? k.id : x.uses![0]);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  // What is told on the road is put there by the test that asks for it, whatever the game has by now.
  RUMOUR_OF.clear(); HEARSAY.clear();
  for (const k of ROOM_KINDS) ROOM_BY_ID.set(k.id, k);
  rich('azureFoothills');
});
afterEach(() => { for (const k of ROOM_KINDS) ROOM_BY_ID.delete(k.id); vi.useRealTimers(); });

const INN = 'azureFoothills/cloudrest/inn';
const HOUSE = 'azureFoothills/farming/house';

describe('a thing in an ordinary building', () => {
  it('answers nothing while its kind has not shipped, or when the building, the land or the thing is none', () => {
    expect(near(`${INN}/bed@12#4`)).toMatchObject({ line: 'A guest’s bed', key: true });
    for (const id of ['nowhere/x/inn/bed@12#4', `${INN}/anvil@12#4`, 'azureFoothills/cloudrest/dragon/bed@12#4', 'azureFoothills/a b/inn/bed', '']) {
      expect(near(id)).toEqual({ line: '', under: '', key: false, done: false });
      expect(speak(id).page).toBeNull();
      expect(answer(id, 'do:0')).toMatchObject({ page: null, toast: '' });
    }
    ROOM_BY_ID.delete('inn');
    expect(near(`${INN}/bed@12#4`).key).toBe(false);
  });

  it('is known by the client’s own words for its rooms', () => {
    expect(['', 'guard', 'government', 'cultivation', 'dorm', 'scriptures', 'herbs', 'Inn', 'miller'].map(kindOf)).toEqual(['home', 'office', 'office', 'hall', 'sect', 'library', 'herbs', 'inn', null]);
  });

  it('tells at the inn what is heard on the road, once a day and only there', () => {
    const says = 'Somebody lights a lamp up there every night.';
    RUMOUR_OF.set('azureFoothills:x', { of: 'azureFoothills:x', says, realm: 0 } as never);
    try {
      const hear = (at: string) => speak(at).page!.buttons.filter((x) => x.id === 'hear').map((x) => x.can);
      expect([hear(`${INN}/counter@12#4`), hear(`${INN}/bed@12#4`)]).toEqual([[true], []]);
      const page = answer(`${INN}/counter@12#4`, 'hear').page!;
      expect([page.text, page.notes.length]).toEqual([[says], 1]);
      expect(hear(`${INN}/counter@12#4`)).toEqual([false]);
      expect(answer(`${INN}/counter@12#4`, 'hear').page!.text).not.toEqual([says]);
    } finally { RUMOUR_OF.clear(); }
  });

  it('sells a bed for the night, and says the hour they wake', () => {
    const stones = state().spiritStones;
    const page = answer(`${INN}/bed@22#4`, 'do:0').page!;
    expect(page.buttons.at(-1)).toMatchObject({ id: 'home', label: 'Back' });
    const c = answer(`${INN}/bed@22#4`, 'do:0>sleep');
    expect(c).toMatchObject({ wakes: 6, page: null });
    expect(state().spiritStones).toBe(stones - 8);
    rich('azureFoothills', 0);
    expect(answer(`${INN}/bed@22#4`, 'do:0').page!.buttons[0].can).toBe(false);
  });

  it('opens the town’s own market, one for every shop of the town, and none where the land has none', () => {
    const shop = (land: string, use: string) => `${land}/town/${use}/counter@12#1`;
    const one = answer(shop('azureFoothills', 'cloth'), 'do:0').page!, two = answer(shop('azureFoothills', 'stall'), 'do:0').page!;
    expect(one.buttons).toEqual(two.buttons);
    expect(one.buttons.every((b) => b.id.startsWith('do:0>') || b.id === 'home')).toBe(true);
    // The herbalist's counter goes straight to a table of that same market: the same goods at the same price.
    const goods = (c: RoomCame) => c.page!.buttons.map((b) => b.label);
    expect(goods(answer(shop('azureFoothills', 'herbs'), 'do:0'))).toEqual(goods(answer(shop('azureFoothills', 'cloth'), 'do:0>buy:Herbs and food:0')));
    const market = speak(shop('azureFoothills', 'cloth')).page!.buttons.find((b) => b.id === 'do:0')!.label;
    rich('soulValley');
    expect(labels(speak(shop('soulValley', 'cloth')))).not.toContain(market);
    expect(answer(shop('soulValley', 'cloth'), 'do:0').page?.buttons.some((b) => b.id.startsWith('do:0>')) ?? false).toBe(false);
    const inn = labels(speak('soulValley/lanternRest/inn/counter@12#1'));
    expect(inn[0]).toBe('Ask for a bed');
    expect(inn).not.toContain(market);
  });

  it('sells herbs and pills at the herb shop each by a button of its own, and sees to a wound for the doctor’s fee', () => {
    const counter = 'azureFoothills/town/herbs/counter@12#1';
    expect(labels(speak(counter)).slice(0, 4)).toEqual(['Buy herbs', 'Buy pills', 'Sell herbs', 'Have a wound or a poison seen to']);
    const heal = speak(counter).page!.buttons[3].id;
    expect(answer(counter, heal).page!.buttons.map((b) => b.label)).toEqual(['Back']);
    open('azureFoothills', [], 4, (s) => { s.spiritStones = 5000; s.tutorial.announced.push('world'); s.buffs.push({ id: 'poisoned', name: 'Poisoned', kind: 'injury', modifiers: [], remainingSec: 86_400 }); });
    const page = answer(counter, heal).page!, stones = state().spiritStones;
    expect(page.text[0]).toContain('Poisoned');
    expect(state().spiritStones).toBe(stones);
    const c = answer(counter, page.buttons[0].id);
    expect(c.toast).not.toBe('');
    expect([state().buffs.some((b) => b.id === 'poisoned'), state().spiritStones < stones, labels(c)]).toEqual([false, true, ['Back']]);
    open('azureFoothills', [], 4, (s) => { s.spiritStones = 0; s.tutorial.announced.push('world'); s.buffs.push({ id: 'poisoned', name: 'Poisoned', kind: 'injury', modifiers: [], remainingSec: 86_400 }); });
    expect(answer(counter, heal).page!.buttons[0].can).toBe(false);
  });

  it('offers a thing, a line or a button that is narrowed to a trade or a land only there', () => {
    const labelsOf = (land: string, use: string, thing: string) => labels(speak(`${land}/town/${use}/${thing}@12#1`));
    expect(labelsOf('azureFoothills', 'forge', 'counter')).toContain('See what hangs on the wall');
    expect(labelsOf('azureFoothills', 'dyer', 'counter')).not.toContain('See what hangs on the wall');
    expect(labelsOf('azureFoothills', 'herbs', 'drawers')).not.toContain('Look up what grows in the snow');
    const k = ROOM_BY_ID.get('smithy')!, i = k.things[0].does!.findIndex((a) => a.label === 'See what hangs on the wall');
    expect(answer('azureFoothills/town/dyer/counter@12#1', `do:${i}`).page!.title).toBe('What is for sale'); // pressed all the same
    rich('frostpeak');
    expect(labelsOf('frostpeak', 'herbs', 'drawers')).toContain('Look up what grows in the snow');
  });

  it('gives a book and a way back to the thing, never to all their books', () => {
    const shelf = `${INN.replace('inn', 'library')}/shelf@12#1`;
    const kinds = answer(shelf, 'do:2').page!;
    expect(kinds.title).toBe('Herbs and beasts');
    expect(kinds.buttons.map((b) => b.label)).not.toContain('Back to your books');
    expect(answer(shelf, `${kinds.buttons[0].id}`).page!.title).toBe('Seed and Season');
    expect(answer(shelf, 'do:2>home').page!.title).toBe('The shelves');
  });

  it('tells the client which bench to open, once the craft is known', () => {
    expect(answer(`${INN}/stove@12#1`, 'do:0').bench).toBe('cuisine');
    open('azureFoothills', [], 0, (s) => { s.tutorial.announced = []; });
    expect(answer(`${INN}/stove@12#1`, 'do:0')).toMatchObject({ toast: 'You have not learned this craft yet.' });
  });

  it('seats them, and lets nobody face the wall whose karma is clean', () => {
    const mat = 'azureFoothills/farming/shrine/cushion@6#2';
    expect(labels(speak(mat))).toEqual(['Sit down and cultivate']);
    expect(answer(mat, 'do:0').toast).toContain('knees');
    expect(state().action?.type).toBe('meditate');
    open('azureFoothills', [], 2, (s) => { s.player.karma = -40; s.tutorial.announced.push('meridians', 'seclusion'); });
    expect(labels(speak(mat))).toContain('Face the wall');
    expect(answer(mat, 'do:1').page!.title).toBe('Face the wall');
  });

  it('does nothing for somebody the land does not count', () => {
    rich('willowmere');
    expect(near(`${INN}/bed@12#4`).under).toContain('You have not made the journey');
    expect(answer(`${INN}/bed@12#4`, 'do:0')).toMatchObject({ page: null });
  });
});

describe('somebody’s home', () => {
  it('keeps a stranger at the door, and opens to whoever has knocked on three days, in every house of the town', () => {
    const table = `${HOUSE}/table@12#7`;
    expect(speak(table).page!.text[0]).toContain('You have not been asked to sit down');
    for (let i = 0; i < 3; i++) { speak(`${HOUSE}/door@12#${i}`); speak(`${HOUSE}/door@12#${i}`); nextDay(); }
    expect(speak(table).page!.text[0]).not.toContain('You have not been asked');
    expect(speak('azureFoothills/hunter/house/table@12#7').page!.text[0]).toContain('You have not been asked'); // another town
    expect(speak(`${HOUSE}/chest@12#7`).page!.text[0]).toContain('stays shut');
    expect(Object.keys(state().known.people).filter((x) => x.includes(':room.'))).toEqual(['azureFoothills:room.farming.homes']);
  });

  it('has a story in one house of twelve, and tells it only to somebody it knows', () => {
    const doors = Array.from({ length: 48 }, (_, i) => `${HOUSE}/door@12#${i}`);
    expect(doors.filter((d) => speak(d).page!.text.length > 1)).toEqual([]);
    for (let i = 0; i < 3; i++) { speak(doors[0]); nextDay(); }
    expect(doors.filter((d) => speak(d).page!.text.length > 1)).toHaveLength(4);
  });
});

describe('a hand lent', () => {
  const FIELD = (town: string, seed: number) => `azureFoothills/${town}/farm/field@9#${seed}`;
  const right = (id: string) => { const r = roomAt(id)!; return rightOf(state(), r, r.thing.does!.find((a): a is Extract<RoomAct, { is: 'work' }> => a.is === 'work')!).id; };
  it('is paid once a day in the whole land, whichever house it is lent in, and only when it was the right one', () => {
    const id = FIELD('farming', 1), stones = state().spiritStones;
    const wrong = answer(id, 'do:0').page!.buttons.map((b) => b.id).find((b) => b.startsWith('do:0>') && b !== `do:0>${right(id)}`)!;
    expect(answer(id, wrong).page!.text[0]).toContain('doing very well');
    expect(state().spiritStones).toBe(stones);
    expect(answer(id, `do:0>${right(id)}`).toast).toContain('2 spirit stones');
    expect(state().spiritStones).toBe(stones + 2);
    const other = FIELD('hunter', 9);
    expect(answer(other, `do:0>${right(other)}`).toast).toBe('You have lent a hand in this land today.');
    expect(state().spiritStones).toBe(stones + 2);
    nextDay();
    answer(other, `do:0>${right(other)}`);
    expect(state().spiritStones).toBe(stones + 4);
  });
  it('is not asked for in Willowmere, whose places pay what a day there may', () => {
    rich('willowmere');
    expect(labels(speak('willowmere/paddyford/farm/field@9#1'))).toEqual(['Ask what does well here']);
  });
  it('what is not offered here does nothing when it is pressed all the same, and breaks nothing', () => {
    for (const land of ['willowmere', 'azureFoothills', 'redDust']) {
      rich(land);
      const was = state().spiritStones;
      for (const k of ROOM_KINDS) for (const x of k.things) (x.does ?? []).forEach((act, i) => {
        const id = `${land}/town/${houseOf(k, x)}/${x.id}@12#1`;
        // What stands in another land only has no page here, and pressing it gives nothing.
        if (x.lands && !x.lands.includes(land)) { expect([speak(id).page, answer(id, `do:${i}`).page], id).toEqual([null, null]); return; }
        if (labels(speak(id)).includes(act.label ?? '') || speak(id).page!.buttons.some((b) => b.id === `do:${i}`)) return;
        for (const inner of act.is === 'work' ? act.among.map((y) => `>${y.id}`) : ['', '>home', '>sleep']) expect(answer(id, `do:${i}${inner}`), `${id} ${i}${inner}`).toMatchObject({ page: { title: x.name } });
      });
      expect(state().spiritStones).toBe(was);
    }
  });
});

describe('the words of the kinds', () => {
  const PAGE = 900, LABEL = 42;
  it('there is one for every word the world has, and each thing has a word for every hour, season and stranger', () => {
    expect(ROOM_KINDS.map((k) => k.id).sort()).toEqual(Object.keys(CALLED).sort());
    const seasons = [0, 1, 2, 3].map((n) => { const now = structuredClone(state()); now.time.worldSec += n * 1440 * 30; return now; });
    for (const k of ROOM_KINDS) for (const x of k.things) for (let hour = 0; hour < 24; hour += 3) for (let season = 0; season < 4; season++) {
      const at = { land: 'azureFoothills', town: 'farming', kind: k, thing: x, hour, seed: hour + season };
      expect(sayOf(seasons[season], at), `${k.id}/${x.id} at ${hour}`).not.toBe('');
    }
  });
  it.each(ROOM_KINDS.map((k) => [k.id, k] as [string, RoomKind]))('%s fits its pages', (_, k) => {
    expect(new Set(k.things.map((x) => x.id)).size).toBe(k.things.length);
    for (const x of k.things) {
      expect(x.id).toMatch(/^[a-z][A-Za-z0-9]{0,23}$/);
      expect(x.use.length, x.id).toBeLessThanOrEqual(LABEL);
      for (const l of x.says) expect(l.says.length).toBeLessThanOrEqual(PAGE);
      for (const a of x.does ?? []) {
        expect((a.label ?? '').length).toBeLessThanOrEqual(LABEL);
        if (a.is === 'work') for (const y of a.among) expect(y.label.length).toBeLessThanOrEqual(LABEL);
      }
    }
    const text = JSON.stringify(k);
    expect(text).not.toMatch(/—| – |undefined|TODO|\p{Extended_Pictographic}/u);
    expect(text).not.toMatch(/[A-Za-z]'[A-Za-z]/);
  });
  it('every page behind every thing opens in every land', () => {
    const opened = new Set<RoomThing>();
    for (const land of Object.keys(REGION_MAP_BY_ID).filter((l) => ['azureFoothills', 'soulValley', 'blackwindMarsh', 'fallenBattlefield', 'willowmere'].includes(l))) {
      open(land, [], 8, (s) => { s.spiritStones = 1e6; s.player.karma = -20; });
      for (const k of ROOM_KINDS) for (const x of k.things) {
        if (x.lands && !x.lands.includes(land)) continue;
        const id = `${land}/town/${houseOf(k, x)}/${x.id}@12#3`;
        opened.add(x);
        for (const b of speak(id).page!.buttons.filter((y) => y.can)) {
          const c = answer(id, b.id);
          expect(!!c.page || !!c.toast || !!c.bench, `${id} ${b.label}`).toBe(true);
          expect(c.page?.title ?? 'x').not.toBe('');
        }
      }
    }
    expect(ROOM_KINDS.flatMap((k) => k.things).filter((x) => !opened.has(x)).map((x) => x.id)).toEqual([]);
  });
  it('at the shipwright’s bench opens the page of their own boat, for whoever has one', () => {
    const bench = 'leviathanCoast/tidewatch/boatyard/counter@14.5#3071', boat = (own: boolean) => open('leviathanCoast', [], 4, (s) => { s.kept.boat.own = own; s.bank.boat_sail = 1; });
    boat(false);
    expect(labels(speak(bench))).toContain('Have something made for a boat');
    expect(labels(speak(bench))).not.toContain('Your boat');
    boat(true);
    const page = answer(bench, speak(bench).page!.buttons.find((b) => b.label === 'Your boat')!.id);
    expect(page.page!.title).toBe('Your boat');
    expect(answer(bench, page.page!.buttons.find((b) => b.label === 'Fit a small sail')!.id).toast).toContain('quicker');
    expect(state().kept.boat.sail).toBe(true);
  });
  it('spreads its answers', () => {
    const n = [0, 0, 0, 0];
    for (let i = 0; i < 400; i++) n[pick(`farm#${i}`, 4)]++;
    expect(Math.min(...n)).toBeGreaterThan(60);
    expect(homesId(roomAt(`${HOUSE}/door`)!)).toBe('azureFoothills:room.farming.homes');
  });
});
