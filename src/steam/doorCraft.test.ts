// What is worked, left and kept at a new place, by an invented one, through the engine's way in as the Steam client uses it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BED_PRICE, CRAFTS, HONEYS, LEFT, PIECES, type CraftId } from '../data/steamCrafts';
import type { GameState } from '../engine/state';
import { handsHold } from './doorCraft';
import * as steam from './engine';
import type { Came, Near } from './page';
import { YARD, YARD_ID, YARD_TASKS } from './spots/invented';
import { SPOT_BY_ID } from './spots/run';
import type { Work } from './spots/types';
import { TASK_BY_ID } from './tasks/list';
import { open, reopen, setClock, state } from './tasks/playing';

const speak = (kind = 'spot', id = `${YARD_ID}.keeper@12`) => JSON.parse(steam.speak(kind, id)) as Came;
const answer = (button: string, kind = 'spot', id = `${YARD_ID}.keeper@12`) => JSON.parse(steam.answer(kind, id, button)) as Came;
const near = (kind: string, id: string) => JSON.parse(steam.beside(kind, id)) as Near;
const find = (c: Came, label: string) => { const b = c.page?.buttons.find((x) => x.label.startsWith(label)); if (!b) throw new Error(`no "${label}" among ${c.page?.buttons.map((x) => x.label).join(' | ')}`); return b; };
/** Press the button of these words on the page that is open. */
const press = (c: Came, label: string) => { const b = find(c, label); expect(b.can, `${label}: ${b.under}`).toBe(true); return answer(b.id); };
const hold = (bank: Record<string, number>, change: (s: GameState) => void = () => {}) => { const s = state(); Object.assign(s.bank, bank); change(s); reopen(s); };

/** So many hours of the world's own clock. */
const pass = (hours: number) => hold({}, (s) => { s.time.worldSec += hours * 3600; });

/** The invented keeper with these works, and nothing else to press. */
function lay(...works: Work[]): void {
  const x = structuredClone(YARD);
  Object.assign(x.people[0], { works, offers: [], serves: [], goods: undefined, asks: [] });
  SPOT_BY_ID.set(x.id, x);
}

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

describe('a craft', () => {
  it('does not offer to teach at a bench where nobody does', () => {
    lay({ is: 'craft', craft: 'bamboo' });
    const c = speak();
    expect(c.page!.buttons.some((b) => b.label.startsWith('Learn'))).toBe(false);
    expect(find(c, 'Work at bamboo')).toMatchObject({ under: 'Nobody has shown you how yet.' });
  });
  it('is learned from its teacher, made at the bench, and its ranks are said in words', () => {
    lay({ is: 'craft', craft: 'bamboo', teaches: true, says: 'Mind the edge.' });
    let c = press(speak(), 'Learn bamboo');
    expect(c.page!.text).toEqual(['Mind the edge.']);
    expect(c.page!.notes).toEqual(['Nobody has shown you how yet.']);
    c = press(c, 'Ask to be shown');
    expect(c.page!.sub).toBe('Helper');
    expect(c.page!.notes[0]).toBe('Three more pieces that you have never made, and you are Apprentice.');
    // Deeds are done out in the world, and named as such.
    expect(c.page!.notes.join(' ')).toContain('Done and not made, and new to you: cane split clean and a fence panel tied.');
    c = press(c, 'A basket');
    expect(find(c, 'Make it')).toMatchObject({ can: false });
    hold({ thin_cane: 9, lake_reed: 9 });
    c = press(press(press(speak(), 'Work at bamboo'), 'A basket'), 'Make it');
    expect(state().bank.furn_caneBasket).toBe(1);
    expect(state().bank.thin_cane).toBe(7);
    for (const x of ['A mat', 'A flute']) press(press(press(speak(), 'Work at bamboo'), x), 'Make it');
    expect(press(speak(), 'Work at bamboo').page!.sub).toBe('Apprentice');
    expect(find(speak(), 'Work at bamboo').under).toBe('You are Apprentice');
  });

  it('is not taught by a bench alone, and nothing above their rank is on it', () => {
    lay({ is: 'craft', craft: 'bamboo' });
    const c = press(speak(), 'Work at bamboo');
    expect(c.page!.buttons.map((b) => b.label)).toEqual(['Back to Old Invented Wen']);
    expect(answer('work:0>learn').page!.sub).toBe('');
    hold({ thin_cane: 9 }, (s) => { s.known.steps['craft.bamboo'] = 1; });
    expect(answer('work:0>make:bamboo.blind').toast).toBe('');
    expect(state().bank.furn_caneBlind).toBeUndefined();
  });
});

describe('the crafts of the lands beyond', () => {
  const learned = (s: GameState, ...crafts: CraftId[]) => { for (const c of crafts) s.known.steps[`craft.${c}`] = 1; };

  it('are taught with the craft’s own word, where the place has none', () => {
    lay({ is: 'craft', craft: 'tea', teaches: true }, { is: 'craft', craft: 'stone', teaches: true, says: 'Wet it.' });
    let c = press(speak(), 'Learn tea');
    expect(c.page!.text).toEqual([CRAFTS.tea.says]);
    c = press(c, 'Ask to be shown');
    expect(c.page!.sub).toBe('Helper');
    hold({ tea_leaf: 2 });
    c = press(press(press(speak(), 'Work at tea'), 'Plain tea'), 'Make it');
    expect([state().bank.plain_tea, state().bank.tea_leaf ?? 0]).toEqual([1, 0]);
    expect(c.page!.buttons[0].can).toBe(false);
    expect(press(speak(), 'Learn stone and jade').page!.text).toEqual(['Wet it.']);
  });

  it('fire glass only in a kiln that is for it, and a potter’s kiln stays a potter’s', () => {
    lay({ is: 'leave', kind: 'kiln', as: 'pots' }, { is: 'leave', kind: 'kiln', as: 'glass', what: PIECES.filter((p) => p.craft === 'glass' && p.from).map((p) => p.id), label: 'See to the glass kiln' });
    hold({ glass_sand: 9 }, (s) => learned(s, 'clay', 'glass'));
    const pots: string[] = [];
    let c = press(speak(), 'See to the kiln');
    pots.push(...c.page!.buttons.map((b) => b.id));
    c = press(c, 'More');
    pots.push(...c.page!.buttons.map((b) => b.id));
    expect(pots.some((x) => x.includes('clay.'))).toBe(true);
    expect(pots.some((x) => x.includes('glass.') || x.includes('bells.'))).toBe(false);
    // An old page, or a made-up press, puts no glass among the pots.
    answer('work:0>put:glass.beads:1');
    expect(state().kept.left).toEqual([]);
    c = press(press(speak(), 'See to the glass kiln'), 'Glass beads');
    press(c, 'Fire three of them');
    expect(state().kept.left[0]).toMatchObject({ kind: 'kiln', what: 'glass.beads', n: 3 });
    pass(LEFT.kiln.hours);
    c = press(press(speak(), 'See to the glass kiln'), 'Take it out');
    expect(state().bank.glass_beads).toBe(3);
  });

  it('say which tool brings one more', () => {
    lay({ is: 'raw', raw: 'teaLeaf' });
    expect(find(speak(), 'Pick tea').under).toBe('');
    hold({ paper_umbrella: 1 });
    expect(find(speak(), 'Pick tea').under).toBe('One more with your Paper Umbrella');
    press(speak(), 'Pick tea');
    expect(state().bank.tea_leaf).toBe(4);
  });

  it('all fit on the page of their hands, in parts, whoever has learned every one', () => {
    const all = Object.keys(CRAFTS) as CraftId[];
    hold({}, (s) => learned(s, ...all));
    expect(speak('self', 'hands').page!.buttons.find((b) => b.id === 'crafts')!.under).toBe(`${all.length} of them`);
    const seen = new Set<string>();
    let id = 'crafts';
    for (let i = 0; i < 3; i++) {
      const { page } = answer(id, 'self', 'hands');
      expect(page!.buttons.length).toBeLessThanOrEqual(8);
      expect(page!.text.length).toBeLessThanOrEqual(4);
      for (const b of page!.buttons) if (b.id.startsWith('craft:')) seen.add(b.id.slice(6));
      id = page!.buttons.find((b) => b.id.startsWith('crafts:'))!.id;
    }
    expect([...seen]).toEqual(all);
    expect(answer('craft:bells', 'self', 'hands').page!.sub).toBe('Helper');
  });
});

describe('what is left to ripen', () => {
  it('a hive fills by itself, is moved to other flowers, and is told of wherever they are', () => {
    lay({ is: 'leave', kind: 'hive', as: 'hive' });
    hold({}, (s) => { s.known.steps['craft.bees'] = 1; });
    let c = press(speak(), 'See to the hive');
    const [first, second] = Object.keys(HONEYS) as (keyof typeof HONEYS)[];
    c = press(c, `Set it by ${HONEYS[first].by}`);
    expect(c.toast).toMatch(/^It is left to itself now\. Come back in about/);
    c = press(c, `Set it by ${HONEYS[second].by}`);
    expect(state().kept.left[0]).toMatchObject({ kind: 'hive', at: `${YARD_ID}.hive`, what: second });
    expect(speak('self', 'hands').page!.buttons.find((b) => b.id === 'left:0')!.under).toBe('0 of 1 ready');
    pass(LEFT.hive.hours);
    expect(answer('left:0', 'self', 'hands').page!.text[0]).toMatch(/: ready \(Old Invented Wen\)\.$/);
    c = press(press(speak(), 'See to the hive'), 'Take it out');
    expect(c.toast).not.toBe('');
    expect(Object.keys(state().bank).some((x) => x.endsWith('_honey'))).toBe(true);
  });

  it('a kiln takes one to three of a kind, and a jar is opened at an age or left', () => {
    lay({ is: 'leave', kind: 'kiln', as: 'kiln' }, { is: 'leave', kind: 'jar', as: 'cellar', what: ['plum'] });
    hold({ blue_clay: 20, spirit_rice: 9, mountain_plum: 9, wine_yeast: 9, wine_jar: 9, jar_seal: 9, spirit_clay_jar: 1 }, (s) => { s.known.steps['craft.clay'] = 1; s.known.steps['craft.brewing'] = 1; });
    let c = press(press(press(speak(), 'See to the kiln'), 'More'), 'A medicine jar');
    c = press(c, 'Fire three of them');
    expect(state().kept.left[0]).toMatchObject({ kind: 'kiln', n: 3 });
    c = press(press(speak(), 'See to the jar'), 'Plum Wine');
    expect(find(c, 'Use a jar of humming clay').can).toBe(true);
    c = press(c, 'Seal it and leave it');
    expect(c.page!.buttons.some((b) => b.label === 'Open the jar')).toBe(false);
    pass(LEFT.jar.hours * 2);
    c = press(speak(), 'See to the jar');
    const open_ = find(c, 'Open the jar');
    // The page is old by the time it is pressed: the wine is another now, and is not poured unseen.
    expect(answer('work:1>take:neverSeen').page!.text).toEqual(c.page!.text);
    expect(state().kept.left).toHaveLength(2);
    answer(open_.id);
    expect(Object.keys(state().bank).some((x) => x.startsWith('wine_plum_'))).toBe(true);
    c = press(press(speak(), 'See to the kiln'), 'Take it out');
    expect(state().bank.medicine_jar).toBe(3);
  });
});

describe('what is had there and carried', () => {
  it('clay is dug once a day, the cup is filled at a spring and drunk elsewhere', () => {
    lay({ is: 'raw', raw: 'blueClay' }, { is: 'water' });
    expect(speak().page!.buttons.map((b) => b.label)).not.toContain('Fill your cup');
    press(speak(), 'Dig clay');
    expect(state().bank.blue_clay).toBe(6);
    expect(find(speak(), 'Dig clay').can).toBe(false);
    hold({ stone_cup: 1 });
    press(speak(), 'Fill your cup');
    expect(state().bank.stone_cup_full).toBe(1);
    const c = speak('self', 'hands');
    expect(find(c, 'Drink from your cup').under).not.toBe('');
  });

  it('a blessing for the fishing, and a cord tied on before a journey', () => {
    lay({ is: 'blessing' });
    press(speak(), 'Ask for a blessing');
    expect(state().buffs.length).toBeGreaterThan(0);
    hold({ blessing_cord: 1 });
    expect(find(speak('self', 'hands'), 'Tie on the blessing cord').can).toBe(true);
    answer('cord', 'self', 'hands');
    expect(state().bank.blessing_cord).toBeUndefined();
  });

  it('the page of their hands is not on the list before there is anything on it', () => {
    expect(handsHold(state())).toBe(false);
    const all = () => JSON.stringify(answer('part:self', 'self', 'all').page!.buttons);
    expect(all()).not.toContain('What your hands know');
    hold({}, (s) => { s.known.steps['craft.clay'] = 1; });
    expect(all()).toContain('What your hands know');
  });
});

describe('a house and a boat of their own', () => {
  it('the house shows once it is theirs: a free bed that says when they wake, the table and the chest', () => {
    lay({ is: 'house' });
    expect(speak().page!.buttons).toEqual([]);
    hold({ furn_camphorChest: 1, spirit_grass: 3, steamed_spirit_rice: 2 }, (s) => { s.kept.house = true; s.spiritStones = BED_PRICE; });
    const c = press(speak(), 'Go into your house');
    const chest = press(c, 'Open the camphor chest');
    let k = press(chest, 'Put something in');
    k = press(k, 'Herbs and food');
    k = press(k, 'Spirit Grass');
    expect(state().locked).toContain('spirit_grass');
    expect(press(press(k, 'Back to the chest'), 'Take out Spirit Grass').toast).toBe('Spirit Grass: taken out of the chest.');
    expect(state().locked).not.toContain('spirit_grass');
    answer('work:0>eat:steamed_spirit_rice');
    expect(state().bank.steamed_spirit_rice).toBe(1);
    const up = press(press(speak(), 'Go into your house'), 'Sleep until the morning');
    expect(up.wakes).toBeGreaterThan(0);
    expect(up.page).toBeNull();
    expect(state().spiritStones).toBe(BED_PRICE);
  });

  it('the boat has its page at its post and at any landing, and its changes are fitted there', () => {
    lay({ is: 'boat' });
    expect(near('own', 'boat')).toEqual({ line: '', under: '', key: false, done: false });
    expect(speak('own', 'boat').page).toBeNull();
    expect(press(speak(), 'Your boat').page!.title).toBe('A mooring post');
    hold({ boat_sail: 1 }, (s) => { s.kept.boat.own = true; });
    expect(near('own', 'boat')).toEqual({ line: 'your boat', under: '', key: true, done: false });
    const c = speak('own', 'boat');
    expect(find(c, 'Fit a fish tank').can).toBe(false);
    expect(answer(find(c, 'Fit a small sail').id, 'own', 'boat').toast).toContain('quicker');
    expect(state().kept.boat.sail).toBe(true);
  });

  it('the beast at their side is named with the body it has here, and one without a body is not', () => {
    const beast = (uid: number, species: string) => ({ uid, species, xp: 0, bornAt: 0 }) as unknown as GameState['beasts']['owned'][number];
    expect(near('own', 'beast').key).toBe(false);
    const s = state();
    s.beasts.owned = [beast(1, 'vermilionPhoenix'), beast(2, 'jadeRabbit')];
    s.beasts.companions = [1, 2, null];
    s.abode.rooms.beastPen = 3;
    reopen(s);
    expect(near('own', 'beast')).toEqual({ line: 'Jade Moon Rabbit', under: 'spiritRabbit', key: true, done: false });
    expect(speak('own', 'beast').page!.title).toBe('Your beasts');
  });
});
