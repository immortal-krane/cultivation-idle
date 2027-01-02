// The pages of a new place, by an invented one (spots/invented.ts), through the engine's way in as the Steam client uses it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { doctorFee } from '../data/aroundFights';
import { consignmentValue } from '../data/auction';
import { REFINING_STONE } from '../data/crafting';
import { ITEMS } from '../data/items';
import { marketStock, SETTLEMENT_BY_REGION, SETTLEMENTS } from '../data/settlements';
import { SKILLS } from '../data/skills';
import { MAX_DAO_LEVEL } from '../data/daos';
import type { SkillId } from '../data/types';
import { abilityValue, atUnity } from '../engine/systems/daoAbilities';
import { itemCount } from '../engine/systems/inventory';
import { sellValue } from '../engine/systems/unions';
import { Game } from '../engine/game';
import { opBlocker } from '../engine/rankedAscent';
import type { GameState } from '../engine/state';
import { loneStock, mostBack } from './loneTrader';
import { BOATS } from './mapWords';
import type { PlaceNow } from './doorSpot';
import * as steam from './engine';
import type { Came, Near } from './page';
import { YARD, YARD_ID, YARD_TASKS } from './spots/invented';
import { all, SPOT_BY_ID } from './spots/run';
import { HALL_ASKS, HALL_FOR, HALL_STRING, STONE_ASKS } from './spots/doorAndRoot';
import { withMore } from './works/merge';
import type { Service, Spot, SpotThing } from './spots/types';
import { TASK_BY_ID } from './tasks/list';
import { nextDay, open, play, reopen, setClock, state } from './tasks/playing';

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

describe('a door that asks, and a stone that knows one’s root', () => {
  /** The steps of the yard as the hall's door, with what the second layer lays over it. */
  const hall = (pass: string) => lay((x) => {
    const first = { id: x.things[0].id, name: 'The steps', use: 'Look up', text: [{ says: ['Two guards look at you.'] }], asks: HALL_ASKS }, string = HALL_STRING.map((a) => ({ ...a, when: [{ did: pass }] }));
    x.things[0] = withMore({ ...x, things: [first] }, { id: x.id, things: { [first.id]: { asks: string } } }).things[0];
  });
  it('asks first, and gives the answers only after the knock', () => {
    hall('nobody:ever.did');
    const thing = SPOT_BY_ID.get(YARD_ID)!.things[0].id;
    expect(labels(speak(thing))).toContain('Knock');
    expect(labels(speak(thing))).not.toContain('It is for me');
    const asked = answer(thing, 'ask:knock');
    expect(asked.page!.text.join()).toContain('Who is it for?');
    expect(labels(asked).slice(0, 3)).toEqual(['It is for me', 'I am looking for Clerk Mei', 'Where may I go, then?']);
    expect(labels(asked)).not.toContain('Show the red string');
    expect(labels(asked)).not.toContain('Say nothing, and wait');
    const told = answer(thing, 'ask:me');
    expect(told.page!.text.join()).toContain('It is always for me');
    expect(labels(told)).toContain('Knock');
    expect(answer(thing, 'ask:wait').page!.text.join()).toBe('Two guards look at you.'); // not theirs to press
  });
  it('takes the red string of whoever was let in at the gate, and of nobody before', () => {
    expect(HALL_STRING.map((a) => a.when)).toEqual([[{ did: 'blackwindMarsh:moonGate.pass' }]]);
    hall(ROPE.id);
    const thing = SPOT_BY_ID.get(YARD_ID)!.things[0].id;
    expect(labels(answer(thing, 'ask:knock'))).not.toContain('Show the red string');
    play(ROPE, 0, { pages: [], words: [] });
    expect(labels(answer(thing, 'ask:knock'))).toContain('Show the red string');
    expect(answer(thing, 'ask:string').page!.text).toEqual([HALL_STRING[0].says]);
  });
  it('opens to an Outer Disciple of the Blood Moon, and shuts again when they leave the sect or fall in rank', () => {
    lay((x) => { x.doors = [{ id: 'hallOpen', when: HALL_FOR }]; });
    /** Loaded as they are: the door is read from that and never from the save. */
    const as = (sect: string | null, rank: number): boolean => { const s = state(); Object.assign(s.sect, { id: sect, rank }); reopen(s); return open(); };
    const open = (): boolean => { const { there, gone } = now()[0]; expect(there.includes('hallOpen')).toBe(!gone.includes('hallOpen')); return there.includes('hallOpen'); };
    expect(as(null, 0)).toBe(false);
    expect(as('bloodMoon', 0)).toBe(false);
    expect(as('bloodMoon', 1)).toBe(true);
    expect(as('bloodMoon', 2)).toBe(true);
    expect(as('bloodMoon', 0)).toBe(false); // fell in rank
    expect(as('azureCloud', 1)).toBe(false);
    expect(as('bloodMoon', 1)).toBe(true);
    expect(as(null, 0)).toBe(false); // left
  });
  it('shows every root its own words under one button, and never two', () => {
    lay((x) => { x.people[0].asks = STONE_ASKS; });
    const who = SPOT_BY_ID.get(YARD_ID)!.people[0].id, { says: first, by } = STONE_ASKS[0], seen = new Set<string>();
    const born = (begins: string, grade: GameState['player']['root']['grade'], ...elements: GameState['player']['root']['elements'][number]['element'][]) => {
      const s = state();
      s.player.root = { grade, elements: elements.map((element) => ({ element, purity: 50 })) };
      reopen(s);
      expect(by!.filter((b) => all(s, SPOT_BY_ID.get(YARD_ID)!, b.when))).toHaveLength(1);
      expect(labels(speak(who)).filter((x) => x === 'Hold the old testing stone')).toHaveLength(1);
      const text = answer(who, 'ask:stone').page!.text;
      expect(text).toHaveLength(1);
      expect(text[0].startsWith(`${first} ${begins}`), text[0]).toBe(true);
      seen.add(text[0]);
    };
    born('One colour', 'heavenly', 'fire');
    born('It does not light. It ticks', 'variant', 'lightning');
    born('It does not light. When you try', 'variant', 'ice');
    born('It does not light. Every flame', 'variant', 'wind');
    born('Two colours', 'earth', 'fire', 'wood');
    born('Three colours', 'human', 'fire', 'wood', 'water');
    born('Four colours', 'mixed', 'fire', 'wood', 'water', 'metal');
    born('All five', 'pseudo', 'fire', 'wood', 'water', 'metal', 'earth');
    expect(seen.size).toBe(8);
    expect([...seen].sort()).toEqual(by!.map((b) => `${first} ${b.says}`).sort());
  });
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

  it('says so in a land that has none, where only a doctor and a trader see to them all the same', () => {
    SPOT_BY_ID.delete(YARD_ID);
    const far = { ...structuredClone(YARD), id: 'soulValley:inventedYard' };
    far.things[0].serves = ['market', 'board', 'doctor', 'trade'];
    SPOT_BY_ID.set(far.id, far);
    open('soulValley');
    const page = (JSON.parse(steam.speak('spot', `${far.id}.stone@12`)) as Came).page!;
    expect(page.buttons.map((b) => [b.can, b.under])).toEqual([
      [false, 'Nobody in this land keeps a market.'], [false, 'This land has no town that would do that for you.'], [true, 'You have no wound that wants a doctor'], [true, ''],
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

  it('lets the keeper of a counter speak over it: while you look, and when you have bought', () => {
    open('redDust', [], 2, (s) => { s.spiritStones = 1e6; });
    lay((x) => { x.people[0].goods = ['steamed_spirit_rice']; x.people[0].looks = 'Look, then.'; x.people[0].sold = 'It is yours.'; });
    const list = answer('keeper', 'serve:trade').page!;
    expect(list.text.join(' ')).toContain('Look, then.');
    const one = answer('keeper', list.buttons[0].id).page!;
    expect(one.text.join(' ')).not.toContain('It is yours.');
    expect(answer('keeper', one.buttons[0].id).page!.text.join(' ')).toContain('It is yours.');
  });

  /** Everybody who sells in a land that has no town. */
  const lonely = () => [...SPOT_BY_ID.values()].filter((x) => !SETTLEMENT_BY_REGION[x.id.split(':')[0]])
    .flatMap((x) => x.people.filter((p) => p.serves?.includes('trade')).map((p) => ({ p, at: `${x.id}.${p.id}@${p.hours?.[0] ?? 12}`, land: x.id.split(':')[0], goods: p.goods ?? [] })));
  /** On their lists, and not sold: no plain town has the first three, and the robe would pay for itself at the Unity of Destruction. */
  const KEPT_BACK = ['soul_calming_incense', 'talisman_paper', 'ironwood', 'hemp_robe'];

  it('lets every trader sell what a plain town sells in a land that has no town, for more than it sells again', () => {
    const lone = lonely();
    expect(lone.length).toBeGreaterThan(8);
    const away: string[] = [];
    for (const t of lone) {
      open(t.land, [], 4, (s) => { s.spiritStones = 1e6; });
      const press = (b: string) => (JSON.parse(steam.answer('spot', t.at, b)) as Came).page!;
      const list = press('serve:trade');
      if (!list) { away.push(t.at); continue; } // there on some days only
      expect(list.buttons.slice(0, -1).map((b) => [b.id, b.can]), t.at).toEqual(t.goods.map((x) => [`serve:trade>good:${x}`, !KEPT_BACK.includes(x)]));
      const was = state(), item = t.goods.find((x) => !KEPT_BACK.includes(x))!;
      press(`serve:trade>take:1:${item}`);
      expect(itemCount(state(), item), t.at).toBe(itemCount(was, item) + 1);
      expect(was.spiritStones - state().spiritStones, t.at).toBeGreaterThan(ITEMS[item].sellPrice);
      const before = state();
      press('serve:trade>take:1:phoenix_parasol');
      expect(state().spiritStones, t.at).toBe(before.spiritStones);
    }
    expect(away).toEqual(['soulValley:palewater.papersman@7']); // he comes on the day of the big sheets
  });

  it('lets nobody gain by selling again what such a trader sold them, whatever they are, and is no cheaper than a town of that rank', () => {
    const towns = SETTLEMENTS.filter((x) => x.tier === 'town').map((x) => new Map(marketStock(x).map((e) => [e.itemId, e.price])));
    expect(towns.length).toBeGreaterThan(3);
    const sold = new Set<string>(), back = new Set<string>();
    /** For one of a lot, however large the lot is that rounds best. */
    const house = (x: string): number => Math.max(...Array.from({ length: 100 }, (_, i) => consignmentValue(ITEMS[x].sellPrice, i + 1) / (i + 1)));
    for (const t of lonely()) {
      // The lowest price and the highest sale there are: famed in that land and far above it, every craft's hallmark, the Dao of Destruction at Unity.
      open(t.land, [], 17, (s) => {
        s.spiritStones = 1e9;
        s.renown = { ...s.renown, lands: { ...s.renown?.lands, [t.land]: { fame: 100, infamy: 0 } } } as GameState['renown'];
        s.unions = Object.fromEntries(Object.keys(SKILLS).map((k) => [k as SkillId, { joined: true, hallmark: true, passedYear: 1 }]));
        s.daos.destruction = { ...s.daos.destruction, level: MAX_DAO_LEVEL };
        s.beyond = { ...s.beyond, throne: ['destruction'] } as GameState['beyond'];
      });
      const s = state();
      expect([abilityValue(s, 'destruction'), atUnity(s, 'destruction'), s.unions?.forging?.hallmark]).toEqual([60, true, true]);
      const stock = new Map(loneStock(s, t.p).map((e) => [e.itemId, e.price]));
      for (const x of t.goods) {
        const price = stock.get(x);
        if (price === undefined) { back.add(x); continue; }
        sold.add(x);
        const stone = ITEMS[x].equip ? 0.2 * Math.max(sellValue(s, REFINING_STONE), house(REFINING_STONE)) : 0;
        const most = Math.max(sellValue(s, x) + stone, house(x));
        expect(most, `${t.at}: ${x} for ${price}`).toBeLessThan(price);
        expect(mostBack(x), x).toBeGreaterThanOrEqual(most - 1e-9);
        // Every town of that rank has it, for no more: so no craft makes more of it than it could before.
        for (const town of towns) expect(town.get(x), x).toBeLessThanOrEqual(price);
      }
      expect(stock.size, t.at).toBeGreaterThan(1);
    }
    expect(sold.size).toBeGreaterThan(30);
    expect([...back].sort()).toEqual([...KEPT_BACK].sort());
  });

  it('takes the goods of such a trader from the place, and gives the website’s engine no new way to buy', () => {
    const at = [...SPOT_BY_ID.values()].filter((x) => x.id.startsWith('fallenBattlefield:')).flatMap((x) => x.people.filter((p) => p.serves?.includes('trade')).map((p) => `${x.id}.${p.id}@${p.hours?.[0] ?? 12}`))[0];
    open('fallenBattlefield', [], 4, (s) => { s.spiritStones = 1e6; });
    const was = state();
    for (const b of ['take:1:immortal_peach', 'take:-1:iron_ore', 'take:7:iron_ore', 'take:1:iron_ore,spirit_jade', 'good:constructor']) steam.answer('spot', at, 'serve:trade>' + b);
    expect(state().spiritStones).toBe(was.spiritStones);
    expect(state().bank).toEqual(was.bank);
    // Only as many as they can pay for.
    open('fallenBattlefield', [], 4, (s) => { s.spiritStones = 1; });
    const goods = SPOT_BY_ID.get(at.slice(0, at.lastIndexOf('.')))!.people.find((p) => at.includes('.' + p.id + '@'))!.goods!;
    steam.answer('spot', at, `serve:trade>take:100:${goods[0]}`);
    expect(state().spiritStones).toBe(1);
    expect(opBlocker('world')).not.toBeNull();
    expect(Object.getOwnPropertyNames(Game.prototype).filter((x) => /trader/i.test(x))).toEqual([]);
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
