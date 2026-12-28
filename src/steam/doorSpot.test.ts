// The pages of a new place, by an invented one (spots/invented.ts), through the engine's way in as the Steam client uses it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { doctorFee } from '../data/aroundFights';
import { itemCount } from '../engine/systems/inventory';
import type { GameState } from '../engine/state';
import { BOATS } from './mapWords';
import type { PlaceNow } from './doorSpot';
import * as steam from './engine';
import type { Came, Near } from './page';
import { YARD, YARD_ID, YARD_TASKS } from './spots/invented';
import { SPOT_BY_ID } from './spots/run';
import type { Service, Spot, SpotThing } from './spots/types';
import { TASK_BY_ID } from './tasks/list';
import { nextDay, open, play, setClock, state } from './tasks/playing';

const id = (what: string, hour: number | '' = 12) => `${YARD_ID}.${what}${hour === '' ? '' : `@${hour}`}`;
const near = (what: string, hour?: number | '') => JSON.parse(steam.beside('spot', id(what, hour))) as Near;
const speak = (what: string, hour?: number | '') => JSON.parse(steam.speak('spot', id(what, hour))) as Came;
const answer = (what: string, button: string, hour?: number | '') => JSON.parse(steam.answer('spot', id(what, hour), button)) as Came;
const nowAll = (hour: number, land: string) => (JSON.parse(steam.changed(land, hour)) as { places: PlaceNow[] }).places;
const now = (hour = 12) => nowAll(hour, 'redDust').filter((x) => x.id === YARD_ID);
const labels = (c: Came) => (c.page?.buttons ?? []).map((b) => b.label);
const [ROPE, VOTE, JAR] = YARD_TASKS;

/** The invented place, changed for one test. */
function lay(change: (x: Spot) => void = () => {}): void {
  const x = structuredClone(YARD);
  change(x);
  SPOT_BY_ID.set(x.id, x);
}
const serving = (serves: Service[], more: Partial<SpotThing> = {}) => lay((x) => Object.assign(x.things[0], { serves, ...more }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
  for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t);
  lay();
  open('redDust');
});
afterEach(() => {
  for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id);
  SPOT_BY_ID.delete(YARD_ID);
  vi.useRealTimers();
});

describe('somebody at a new place', () => {
  it('is spoken with by name, says the stranger’s line first and knows them the day after', () => {
    expect(near('keeper')).toEqual({ line: 'Speak with Old Invented Wen', under: 'Keeps the yard.', key: true, done: false });
    expect(near('goatherd').line).toBe('Speak with the goatherd');
    expect(speak('keeper').page).toMatchObject({ title: 'Old Invented Wen', sub: 'Keeps the yard. Stranger.', text: ['“Mind the rope.”'] });
    expect(speak('goatherd').page!.text).toEqual(['“Mine,” she says.']); // words that say who speaks are not quoted twice
    expect(speak('keeper').page!.text).toEqual(['“You again.”']);
    expect(speak('keeper', 22).page!.text).toEqual(['“It is late.”']);
  });

  it('counts one meeting a walking day, and counts none for looking', () => {
    const met = () => state().known.people[`${YARD_ID}.keeper.met`];
    near('keeper'); now();
    expect(met()).toBeUndefined();
    speak('keeper'); speak('keeper');
    const day = JSON.stringify(met());
    nextDay();
    speak('keeper');
    expect(JSON.stringify(met())).not.toBe(day);
  });

  it('is there at their hours only, and nobody answers for them at others', () => {
    expect(near('goatherd', 23)).toEqual({ line: '', under: '', key: false, done: false });
    expect(speak('goatherd', 23).page).toBeNull();
    expect(answer('goatherd', 'home', 23)).toMatchObject({ toast: 'There is nobody here now.', page: null });
    expect(near('goatherd', '').key).toBe(true); // no hour given: only the day is asked
  });

  it('answers what can be asked, and does not offer what they would not say yet', () => {
    expect(labels(speak('keeper'))).toContain('Ask about the rope');
    expect(labels(speak('keeper'))).not.toContain('Ask about the well');
    expect(answer('keeper', 'ask:rope').page!.text).toEqual(['“It is older than I am.”']);
    expect(answer('keeper', 'ask:well').page!.text).not.toContain('“There is something in it.”');
    nextDay(); speak('keeper');
    expect(answer('keeper', 'ask:well').page!.text).toEqual(['“There is something in it.”']);
  });

  it('gives work, which is done through the same page and pays as its task says', () => {
    expect(labels(speak('keeper'))).toContain(ROPE.title);
    const button = speak('keeper').page!.buttons.find((b) => b.label === ROPE.title)!;
    const page = answer('keeper', button.id).page!;
    expect(page.text.join()).toContain(ROPE.asks[0]);
    const begin = page.buttons.find((b) => b.id.includes('begin'))!;
    answer('keeper', begin.id);
    expect(JSON.parse(steam.inHand())).toMatchObject({ id: ROPE.id });
    expect(answer('keeper', page.buttons.at(-1)!.id).page!.title).toBe('Old Invented Wen');
  });

  it('shows what waits for something only once that is done, and never what somebody else offers', () => {
    expect(labels(speak('goatherd'))).not.toContain(VOTE.title);
    expect(answer('goatherd', `task:${VOTE.id}`).page!.title).toBe('The goatherd');
    expect(answer('keeper', `task:${JAR.id}`).page!.title).toBe('Old Invented Wen');
    play(ROPE, 0, { pages: [], words: [] });
    expect(labels(speak('goatherd'))).toContain(VOTE.title);
  });

  it('is refused politely by whoever has left the land', () => {
    open('willowmere');
    expect(near('keeper').under).not.toBe('Keeps the yard.');
    expect(speak('keeper')).toMatchObject({ page: null, says: '“Mind the rope.”' });
    expect(answer('keeper', 'serve:market').page).toBeNull();
    expect(state().known.people[`${YARD_ID}.keeper.met`]).toBeUndefined();
  });

  it('is nobody for an id that is not of a place', () => {
    for (const x of ['', 'keeper', `${YARD_ID}`, `${YARD_ID}.nobody@12`, 'redDust:nowhere.keeper@12']) {
      expect(JSON.parse(steam.beside('spot', x)), x).toMatchObject({ line: '', key: false });
      expect(JSON.parse(steam.speak('spot', x)), x).toMatchObject({ page: null });
      expect(() => steam.answer('spot', x, 'serve:market>x'), x).not.toThrow();
    }
  });
});

describe('being known at a place', () => {
  it('climbs in order, in words only, and says what the next step asks', () => {
    const sub = () => speak('keeper').page!.sub;
    speak('keeper');
    const page = speak('keeper').page!;
    expect(page.notes).toEqual(['To be a known face here: speak with Old Invented Wen on 2 days.']);
    expect(JSON.stringify([page.sub, page.text])).not.toMatch(/\d/);
    nextDay(); speak('keeper');
    expect(sub()).toBe('Keeps the yard. Known face.');
    speak('stone');
    expect(sub()).toBe('Keeps the yard. Known face.'); // what a later step asks does not jump the one before
    play(ROPE, 0, { pages: [], words: [] });
    expect(sub()).toBe('Keeps the yard. Welcome.');
  });
});

describe('something at a new place', () => {
  it('is read, and what is read opens what was hidden', () => {
    expect(near('stone')).toEqual({ line: 'The marked stone', under: 'Read the stone', key: true, done: false });
    expect(near('hatch')).toEqual({ line: 'Something is hollow here.', under: '', key: false, done: false });
    expect(speak('hatch')).toMatchObject({ page: null, says: 'Something is hollow here.' });
    expect(answer('hatch', 'sit').page).toBeNull();
    expect(near('door')).toEqual({ line: '', under: '', key: false, done: false }); // hidden, and says nothing of it
    expect(speak('stone').page).toMatchObject({ title: 'The marked stone', text: ['Here stood a yard.', 'It still does.'] });
    expect(near('hatch').key).toBe(true);
    expect(speak('hatch').page!.text).toEqual(['A dry well.']);
  });

  it('can be sat at, with its own words', () => {
    speak('stone');
    expect(labels(speak('hatch'))).toEqual(['Sit down and cultivate']);
    expect(answer('hatch', 'sit')).toMatchObject({ toast: 'It is quiet at the edge of the well.', page: null });
    expect(state().action?.type).toBe('meditate');
    expect(answer('stone', 'sit').page).not.toBeNull(); // no seat there
  });
});

describe('who comes by, and what has changed', () => {
  it('comes one day in so many, always with their company, and it is the same whenever it is asked', () => {
    const days: string[][] = [];
    for (let d = 0; d < 30; d++) { days.push(now()[0].people.map((p) => p.id)); expect(now()[0].people.map((p) => p.id)).toEqual(days[d]); nextDay(); }
    const there = days.filter((x) => x.includes('singer'));
    expect(there.length).toBeGreaterThanOrEqual(9);
    expect(there.length).toBeLessThanOrEqual(11);
    for (const x of days) expect(x.includes('drummer')).toBe(x.includes('singer'));
    for (const x of days) expect(x).toContain('keeper');
  });

  it('tells the client who is there, what shows and what is changed, and keeps nothing by it', () => {
    const was = steam.stateJson();
    expect(now(23)[0]).toMatchObject({ id: YARD_ID, things: ['stone', 'jars'], hints: ['hatch'], there: [], gone: ['goatPen', 'ropeUp'] });
    expect(now(23)[0].people.map((p) => p.id)).not.toContain('goatherd');
    expect(now(12)[0].people).toContainEqual({ id: 'goatherd', name: 'The goatherd', look: 'farmer' });
    expect(steam.stateJson()).toBe(was);
    play(ROPE, 0, { pages: [], words: [] });
    expect(now()[0]).toMatchObject({ there: ['ropeUp'], gone: ['goatPen'] });
    speak('stone');
    expect(now()[0]).toMatchObject({ things: ['stone', 'jars', 'hatch'], hints: [] });
    expect(nowAll(12, 'willowmere').filter((p) => !p.id.startsWith('willowmere:'))).toEqual([]); // another land hears only of its own
  });

  it.each([[0, 'The goat likes you.', ['goatPen', 'ropeUp']], [1, 'You again.', ['ropeUp']]] as const)('remembers which way they chose (%i)', (way, says, there) => {
    open('redDust', [], 2, (s: GameState) => { s.bank.spirit_grass = 9; s.bank.spirit_rice = 9; });
    speak('keeper');
    play(ROPE, 0, { pages: [], words: [] });
    play(VOTE, way, { pages: [], words: [] });
    expect(speak('keeper').page!.text).toEqual([`“${says}”`]);
    expect(now()[0].there).toEqual(there);
  });
});

describe('what they keep', () => {
  it('opens the town’s own pages, and every one leads back', () => {
    for (const k of ['market', 'teahouse', 'restaurant', 'auction', 'board', 'union', 'merchant', 'feast'] as Service[]) {
      serving([k]);
      const b = speak('stone').page!.buttons.find((x) => x.id === `serve:${k}`)!;
      expect(b, k).toBeTruthy();
      const c = answer('stone', b.id);
      expect(c.page, k).toBeTruthy();
      if (!b.can) { expect(b.under, k).not.toBe(''); expect(c.toast, k).toBe(b.under); continue; }
      expect(c.page!.title, k).not.toBe('The marked stone');
      for (const x of c.page!.buttons.slice(0, -1)) expect(x.id, k).toMatch(new RegExp(`^serve:${k}>`));
      expect(answer('stone', c.page!.buttons.at(-1)!.id).page!.title, k).toBe('The marked stone');
    }
  });

  it('says so in a land that has none, where only a doctor sees to them all the same', () => {
    SPOT_BY_ID.delete(YARD_ID);
    const far = { ...structuredClone(YARD), id: 'soulValley:inventedYard' };
    far.things[0].serves = ['market', 'board', 'doctor', 'trade'];
    SPOT_BY_ID.set(far.id, far);
    open('soulValley');
    const page = (JSON.parse(steam.speak('spot', `${far.id}.stone@12`)) as Came).page!;
    expect(page.buttons.map((b) => [b.can, b.under])).toEqual([
      [false, 'Nobody in this land keeps a market.'], [false, 'This land has no town that would do that for you.'], [true, 'You have no wound that wants a doctor'], [false, 'Nobody in this land keeps a market.'],
    ]);
    expect((JSON.parse(steam.answer('spot', `${far.id}.stone@12`, 'serve:market')) as Came).toast).toBe('Nobody in this land keeps a market.');
    // Hurt, they are healed for the fee every doctor takes.
    open('soulValley', [], 4, (s) => { s.buffs.push({ id: 'poisoned', name: 'Poisoned', kind: 'injury', modifiers: [], remainingSec: 5000 }); s.spiritStones = 1e6; });
    const press = (b: string) => (JSON.parse(steam.answer('spot', `${far.id}.stone@12`, b)) as Came).page!;
    press(press('serve:doctor').buttons[0].id);
    expect([state().buffs.some((b) => b.id === 'poisoned'), 1e6 - state().spiritStones]).toEqual([false, doctorFee(state().player.realm)]);

    SPOT_BY_ID.delete(far.id);
  });

  it('sells a few goods at the market’s own price, and nothing the market has not', () => {
    open('redDust', [], 2, (s) => { s.spiritStones = 1e6; });
    lay((x) => { x.people[0].goods = ['steamed_spirit_rice', 'phoenix_parasol']; });
    const list = answer('keeper', 'serve:trade').page!;
    const market = answer('keeper', 'serve:market');
    expect(market.page!.title).not.toBe(list.title);
    const [rice, wood] = list.buttons;
    const good = [rice, wood].find((b) => b.can)!;
    expect(good, JSON.stringify(list)).toBeTruthy();
    const item = good.id.split('good:')[1];
    const one = answer('keeper', good.id).page!;
    const price = Number(one.sub.replace(/\D/g, ''));
    const was = state();
    answer('keeper', one.buttons[0].id);
    expect(itemCount(state(), item)).toBe(itemCount(was, item) + 1);
    expect(was.spiritStones - state().spiritStones).toBe(price);
    // An id put together by hand buys nothing that is not on the counter.
    const before = steam.stateJson();
    for (const x of ['take:1:spirit_jade', 'take:7:' + item, 'take:-1:' + item, 'good:no_such_thing', 'take:1:']) answer('keeper', `serve:trade>${x}`);
    expect(JSON.parse(before).spiritStones).toBe(state().spiritStones);
    expect(JSON.parse(before).bank).toEqual(state().bank);
    expect(answer('stone', 'serve:trade>take:1:' + item).page!.title).toBe('The marked stone'); // it keeps no counter
  });

  it('lets them sleep for the price of a bed, tells the client which hour it is, and never for nothing', () => {
    open('redDust', [], 2, (s) => { s.spiritStones = 20; });
    const b = answer('jars', 'serve:bed').page!.buttons[0];
    expect(b).toMatchObject({ label: 'Sleep here, 8 spirit stones', can: true });
    expect(answer('jars', b.id)).toMatchObject({ wakes: 6, page: null });
    expect(state().spiritStones).toBe(12);
    open('redDust', [], 2, (s) => { s.spiritStones = 3; });
    const poor = answer('jars', b.id);
    expect(poor.page!.buttons[0]).toMatchObject({ can: false, under: expect.stringMatching(/./) as string });
    expect(poor).not.toHaveProperty('wakes');
    expect(state().spiritStones).toBe(3);
  });

  it('tells of the boats the land has', () => {
    expect(answer('jars', 'serve:ferry').page!.text.join()).toContain('No boat from here goes further');
    const far = { ...structuredClone(YARD), id: 'thousandIsles:inventedYard' };
    SPOT_BY_ID.set(far.id, far);
    open('thousandIsles');
    const text = (JSON.parse(steam.answer('spot', `${far.id}.jars@12`, 'serve:ferry')) as Came).page!.text.join();
    for (const to of Object.values(BOATS.thousandIsles)) expect(text.toLowerCase()).toContain(to.toLowerCase());
    SPOT_BY_ID.delete(far.id);
  });

  it('opens the hidden things by their own pages, and leads back from each', () => {
    const cases: [Service, string][] = [['dungeon', 'wolfDen'], ['vein', ''], ['tribulation', ''], ['gu', ''], ['doctor', ''], ['bed', '']];
    for (const [k, opens] of cases) {
      serving([k], { opens });
      const page = speak('stone').page!;
      const b = page.buttons.find((x) => x.id === `serve:${k}`)!;
      if (!b.can) { expect(b.under, k).toBeTruthy(); continue; }
      const c = answer('stone', b.id);
      expect(c.page, k).toBeTruthy();
      expect(answer('stone', c.page!.buttons.at(-1)!.id).page!.title, k).toBe('The marked stone');
      expect(answer('stone', `serve:${k}>home`).page, k).toBeTruthy();
    }
  });
});
