// The thirteen keepsakes of the two first lands (docs/world-plan/TWO-LANDS-PLAN.md, section 7), one by one: each does what the
// table says, through the engine's way in or its own buttons. What is not done yet is named in NOT_DONE, with what it waits for.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ITEMS } from '../data/items';
import { WINE_AGES } from '../data/steamGoods';
import { Game } from '../engine/game';
import { fairGain } from '../engine/systems/knownGain';
import { itemCount } from '../engine/systems/inventory';
import type { GameState } from '../engine/state';
import * as steam from './engine';
import type { Came } from './page';
import { YARD, YARD_ID } from './spots/invented';
import { SPOT_BY_ID } from './spots/run';
import { loadDrafts } from './spots/list';
import type { Spot, Work } from './spots/types';
import { DRAFTS } from './tasks/drafts';
import { open, reopen, setClock, state } from './tasks/playing';
import { TASK_BY_ID } from './tasks/list';
import { HALL_TASKS } from './schools/willowStaffHall';
import type { Task } from './tasks/types';
import { TUNES } from './tunes';

/** What the table promises and nothing does yet. */
const NOT_DONE: Record<string, string> = {
  'a basket that came over the wall': 'It is furniture, and does not show the last herbs or fish brought in: that is for the eye only, and the client has nothing to show it with yet.',
};

/** Works once they have it, but its activity does not give it: the owner’s page still says that keepsakes are no items (TWO-LANDS-TO-READ.md). */
const NOT_HANDED_OVER = [
  'azureFoothills:blueBowlKiln.bowl', 'azureFoothills:yusBeeCliff.swarm', 'willowmere:shrineOfTheJoiningWaters.bell', 'willowmere:heronwatch.hull',
  'willowmere:roofsBelow.notes', 'willowmere:whistlingCanes.flute', 'willowmere:whistlingCanes.road', 'willowmere:camphorThatRemembers.seventh',
  'willowmere:thornappleHideout.herbalist', 'willowmere:tipsyHeron.wine', 'willowmere:rainCupSpring.outlet', 'willowmere:gooseDroverAtNight.walk',
];

const hold = (bank: Record<string, number>, change: (s: GameState) => void = () => {}) => { const s = state(); Object.assign(s.bank, bank); change(s); reopen(s); };
const answer = (kind: string, id: string, b: string) => JSON.parse(steam.answer(kind, id, b)) as Came;
const speak = (kind: string, id: string) => JSON.parse(steam.speak(kind, id)) as Came;
const lay = (works: Work[], change: (x: Spot) => void = () => {}) => { const x = structuredClone(YARD); Object.assign(x.people[0], { works, offers: [], serves: [], asks: [] }); change(x); SPOT_BY_ID.set(x.id, x); };
const keeper = `${YARD_ID}.keeper@12`;
/** A game of its own, for the few that have no press of their own. */
const game = (bank: Record<string, number>) => { hold(bank); return new Game(state(), 'keepsakes-test'); };

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); lay([]); open('willowmere'); const s = state(); s.map.regionId = 'redDust'; reopen(s); });
afterEach(() => { SPOT_BY_ID.delete(YARD_ID); vi.useRealTimers(); });

describe('each keepsake does what the table says', () => {
  it('a blue bowl: furniture, and a meal from it at their own table is felt longer', () => {
    const lasts = (bank: Record<string, number>) => { const g = game({ steamed_spirit_rice: 0, wine_plum_season: 1, ...bank }); g.state.buffs = []; g.eatAtHome('wine_plum_season'); return Math.max(...g.state.buffs.map((b) => (b as unknown as { remainingSec: number }).remainingSec)); };
    const plain = lasts({});
    for (const id of ['furn_clayBowlCracked', 'furn_clayBowlThumb', 'furn_clayBowlWhole']) {
      expect(ITEMS[id].category).toBe('furniture');
      expect(lasts({ furn_clayBowlCracked: 0, furn_clayBowlThumb: 0, furn_clayBowlWhole: 0, [id]: 1 }), id).toBeGreaterThan(plain);
    }
  });

  it('a pot of honey: cooked into rice, ground into a salve that heals, and a hive of their own', () => {
    lay([{ is: 'craft', craft: 'bees' }, { is: 'leave', kind: 'hive', as: 'hive' }]);
    hold({ pale_honey: 3, clear_honey: 3, spirit_rice: 9, spirit_grass: 9, medicine_jar: 2 }, (s) => { for (const x of ['craft.bees', 'made.bees.pale', 'made.bees.clear', 'made.bees.dark']) s.known.steps[x] = 1; });
    answer('spot', keeper, 'work:0>make:bees.rice');
    answer('spot', keeper, 'work:0>make:bees.salve');
    expect(state().bank).toMatchObject({ honeyed_rice: 1, honey_salve: 2 });
    // It is used from the ring, as a pill is.
    hold({}, (s) => { s.player.hp = 1; });
    const c = speak('self', 'bag');
    expect(c.page!.buttons.some((b) => b.id.startsWith('shelf:Pills'))).toBe(true);
    const hp = state().player.hp;
    answer('self', 'bag', 'use:1:Pills:0:honey_salve');
    expect(state().bank.honey_salve).toBe(1);
    expect(state().player.hp).toBeGreaterThan(hp + 5);
    answer('spot', keeper, 'work:1>put:pale:1');
    expect(state().kept.left[0].kind).toBe('hive');
  });

  it('a blessing cord: tied on before a journey, gone after it, and to be had again', () => {
    hold({ blessing_cord: 1 });
    answer('self', 'hands', 'cord');
    expect(state().bank.blessing_cord).toBeUndefined();
    expect(JSON.stringify(state().buffs)).toContain('cord');
    expect(DRAFTS.find((t) => t.keep === 'a blessing cord')!.again).toBe(true);
  });

  it('a boat with their name on it: the client is told that it is theirs, at any landing', () => {
    hold({}, (s) => { s.kept.boat.own = true; });
    expect(JSON.parse(steam.beside('own', 'boat'))).toMatchObject({ key: true, line: 'your boat' });
  });

  it('one page about water: with seven leaves of one set the Flowing River Sutra can be had', () => {
    const leaf = (n: number): Task => ({ id: `${YARD_ID}.leaf${n}`, title: `Leaf ${n}`, land: 'redDust', keep: `leaf ${n}`, use: { is: 'set', set: 'waterLeaves' }, asks: ['Read it.'], parts: [{ is: 'marks', marks: [{ id: 'x' }] }] });
    const book: Task = { ...leaf(8), id: `${YARD_ID}.sutra`, keep: undefined, use: undefined, gives: { item: 'manual_flowing_river' } };
    const all = [1, 2, 3, 4, 5, 6, 7].map(leaf);
    for (const t of [...all, book]) TASK_BY_ID.set(t.id, t);
    lay([], (x) => { x.things.push({ id: 'desk', name: 'A desk', use: 'Lay them down', text: [{ says: ['Seven leaves.'] }], offers: [book.id], hidden: { until: [{ set: 'waterLeaves', of: 7 }] } }); });
    const there = () => (JSON.parse(steam.changed('redDust', 12)) as { places: { things: string[] }[] }).places[0].things.includes('desk');
    hold({}, (s) => { for (const t of all.slice(1)) s.known.steps[t.id] = 1; });
    expect(there()).toBe(false);
    hold({}, (s) => { s.known.steps[all[0].id] = 1; });
    expect(there()).toBe(true);
    expect(fairGain(book.gives!)).toBe(true);
    answer('spot', `${YARD_ID}.desk@12`, `task:${book.id}>begin`);
    answer('task', `${book.id}@12`, 'did:x');
    expect(state().bank.manual_flowing_river).toBe(1);
    expect(ITEMS.manual_flowing_river.teaches).toBeTruthy();
    for (const t of [...all, book]) TASK_BY_ID.delete(t.id);
  });

  it('a bamboo flute: five tunes, and five places that answer', () => {
    expect(TUNES).toHaveLength(5);
    expect(new Set(TUNES.map((t) => t.place)).size).toBe(5);
    for (const t of TUNES) expect(t.answers).not.toBe('');
  });

  it('the line that is missing from the second tune is the one its task teaches', async () => {
    const d = (await loadDrafts()).find((x) => x.land === 'willowmere')!;
    const song = d.tasks.find((t) => t.id === 'willowmere:twoLanternCrossing.song')!;
    const tune = TUNES.find((t) => t.id === 'crossing')!;
    expect(tune.learned).toEqual([{ did: song.id }]);
    expect(song.parts.find((p) => p.is === 'solve')).toMatchObject({ right: tune.notes });
  });

  it('a camphor chest: what lies in it cannot be sold or thrown out by mistake', () => {
    hold({ furn_camphorChest: 1, spirit_grass: 5 });
    const g = new Game(state(), 'keepsakes-test');
    expect(g.putInChest('spirit_grass')).toBe(true);
    g.sell('spirit_grass', 5);
    expect(itemCount(g.state, 'spirit_grass')).toBe(5);
  });

  it('the note on antidotes: teaches the recipe, and the antidote clears poison and nothing else', () => {
    expect(fairGain({ recipe: 'remedy.antidote' })).toBe(true);
    hold({ spirit_grass: 2, rice_vinegar: 1, medicine_jar: 1 });
    expect(speak('self', 'hands').page!.buttons.map((b) => b.id)).not.toContain('piece:remedy.antidote');
    hold({}, (s) => { s.known.steps['recipe.remedy.antidote'] = 1; });
    answer('self', 'hands', 'make:remedy.antidote');
    expect(state().bank.plain_antidote).toBe(1);
    expect(ITEMS.plain_antidote.pill).toMatchObject({ cleanse: ['poisoned'] });
    expect(ITEMS.plain_antidote.pill!.heal ?? 0).toBe(0);
  });

  it('a jar in the cellar: five ages, by the world’s own clock', () => {
    lay([{ is: 'leave', kind: 'jar', as: 'cellar' }]);
    hold({ mountain_plum: 2, spirit_rice: 3, wine_yeast: 1, jar_seal: 1, wine_jar: 1 }, (s) => { s.known.steps['craft.brewing'] = 1; });
    answer('spot', keeper, 'work:0>put:plum:1');
    const stages = new Set<string>();
    for (const a of WINE_AGES) {
      hold({}, (s) => { s.time.worldSec = s.kept.left[0].since + a.hours * 3600 * 1.01; });
      stages.add(speak('spot', keeper).page!.buttons.find((b) => b.id === 'work:0')!.under);
    }
    expect(stages.size).toBe(5);
  });

  it('a plain willow staff: a weapon to hold, that no market sells', () => {
    expect(ITEMS.willow_staff.equip?.slot).toBe('weapon');
    hold({ willow_staff: 1 });
    const g = new Game(state(), 'keepsakes-test');
    g.equip('willow_staff');
    expect(g.state.equipment.weapon).toBe('willow_staff');
  });

  it('a stone cup: filled at a spring, and drunk outside a fight for some health', () => {
    lay([{ is: 'water' }]);
    hold({ stone_cup: 1 });
    answer('spot', keeper, 'work:0');
    expect(state().bank.stone_cup_full).toBe(1);
    hold({}, (s) => { s.player.hp = 1; });
    answer('self', 'hands', 'drink');
    expect(state().player.hp).toBeGreaterThan(5);
    expect(state().bank).toMatchObject({ stone_cup: 1 });
  });

  it('a goose feather: turns towards somebody who is not quite there', () => {
    lay([], (x) => { x.people[2] = { ...x.people[2], comes: undefined, faint: true }; x.people[3] = { ...x.people[3], comes: undefined }; });
    const singer = () => JSON.parse(steam.beside('spot', `${YARD_ID}.singer@12`)) as { under: string };
    const now = () => JSON.parse(steam.changed('redDust', 12)) as { feather: boolean; places: { people: { id: string; faint?: boolean }[] }[] };
    expect(singer().under).toBe('Passes through.');
    expect(now().feather).toBe(false);
    hold({ goose_feather: 1 });
    expect(singer().under).toBe('Your goose feather turns towards them.');
    expect(now()).toMatchObject({ feather: true });
    expect(now().places[0].people.filter((p) => p.faint).map((p) => p.id)).toEqual(['singer']);
  });

  it('only the staff is handed over by its activity yet: the other twelve wait for whoever writes the two lands', () => {
    const handed = (t: Task) => [t.owns, t.pay && 'itemId' in t.pay ? t.pay.itemId : '', ...[t.gives, ...Object.values(t.givesBy ?? {})].flatMap((x) => [x?.item, x?.recipe])].filter(Boolean);
    const all = [...DRAFTS, ...HALL_TASKS].filter((t) => t.keep);
    expect(all).toHaveLength(13);
    expect(all.filter((t) => handed(t).length).map((t) => t.id)).toEqual([HALL_TASKS.find((t) => t.keep === 'a plain willow staff')!.id]);
    expect(all.filter((t) => !handed(t).length).map((t) => t.id).sort()).toEqual([...NOT_HANDED_OVER].sort());
  });

  it('what is not done is said, and is one of the thirteen', () => {
    expect(ITEMS.furn_caneBasket.category).toBe('furniture');
    const kept = DRAFTS.flatMap((t) => (typeof t.keep === 'string' ? [t.keep] : Object.values(t.keep ?? {})));
    expect(kept).toContain('a basket that came over the wall');
    expect(Object.keys(NOT_DONE)).toEqual(['a basket that came over the wall']);
  });
});
