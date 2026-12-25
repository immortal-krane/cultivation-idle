// The checker of the places (faults.ts): a good invented place has no fault, and each case breaks it in one way and asks
// whether it is said, with the place and the field.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DRAFTS } from '../tasks/drafts';
import { TASK_BY_ID, TASKS } from '../tasks/list';
import { playEveryWay, setClock } from '../tasks/playing';
import type { Task } from '../tasks/types';
import { check, namesIn, type World } from './faults';
import { YARD, YARD_ID, YARD_TASKS } from './invented';
import { loadDrafts, type LandDraft } from './list';
import { SHIPPED_TASKS } from './shipped';
import type { Spot } from './types';

const ANOTHER = 'redDust:inventedWell';
const world = (): World => ({
  places: [{ id: YARD_ID, land: 'redDust', realm: 0, do: [{ service: 'market' }, { service: 'teahouse' }, { service: 'ferry' }] }, { id: ANOTHER, land: 'redDust', realm: 0, do: [] }, { id: 'kunlun:inventedPeak', land: 'kunlun', realm: 0, do: [] }],
  words: { [YARD_ID]: { name: 'The Invented Yard', people: 'Old Invented Wen, who keeps it, and a goatherd.' } },
  looks: new Set(['oldMan', 'farmer', 'townswoman', 'townsman']), tasks: new Map(), errands: new Set(['lamp.errand.bowls']),
});
type Change = (spot: Spot, tasks: Task[], w: World, d: LandDraft) => void;
function after(change: Change = () => {}) {
  const d: LandDraft = { land: 'redDust', spots: [structuredClone(YARD)], tasks: structuredClone(YARD_TASKS), broken: [] };
  const w = world();
  change(d.spots[0], d.tasks, w, d);
  return check([d], w).get(d.land)!;
}
const long = (n: number) => 'a'.repeat(n);
/** Break one field without the types in the way. */
const put = (o: unknown, k: string, v: unknown) => { (o as Record<string, unknown>)[k] = v; };

describe('the checker of the places', () => {
  it('finds nothing in a good place, and lists what is not written yet', () => {
    const told = after();
    expect(told.faults).toEqual([]);
    expect(told.missing).toEqual([ANOTHER]);
    expect(told.notes).toEqual([]);
  });

  it.each<[string, Change, string]>([
    ['a file that cannot be read', (_, __, ___, d) => { d.broken.push('lands/redDust.ts cannot be read'); }, 'cannot be read'],
    ['an unknown place', (x) => { x.id = 'redDust:nowhere'; }, 'no such place in shared/world/places.json'],
    ['a place written twice', (x, _, __, d) => { d.spots.push(structuredClone(x)); }, `${YARD_ID}: is written twice`],
    ['two with one id', (x) => { x.things[0].id = 'keeper'; }, 'two of its people and things are called "keeper"'],
    ['an id that is no word', (x) => { x.people[2].id = 'the singer'; }, 'one short word'],
    ['an unknown look', (x) => { x.people[0].look = 'lampwright'; }, `${YARD_ID}.keeper look: nobody looks like "lampwright"`],
    ['an unknown service', (x) => { put(x.people[0], 'serves', ['candles']); }, 'no service "candles"'],
    ['a service the land has no page for', (x, _, __, d) => { x.id = 'kunlun:inventedPeak'; d.land = 'kunlun'; x.people[0].serves = ['restaurant']; }, 'kunlun has no restaurant to open'],
    ['a counter with nothing on it', (x) => { x.people[0].goods = undefined; }, '"trade" wants goods'],
    ['goods with no counter', (x) => { x.people[0].serves = ['market']; }, 'does not serve "trade"'],
    ['goods that are no item', (x) => { x.people[0].goods = ['no_such_thing']; }, 'no item "no_such_thing"'],
    ['goods no market sells', (x) => { x.people[0].goods = ['willow_staff']; }, 'no market in the world sells'],
    ['a dungeon with no id', (x) => { x.people[0].serves = ['dungeon']; x.people[0].goods = undefined; }, '"dungeon" wants "opens"'],
    ['a vein that is none', (x) => { x.things[0].serves = ['vein']; x.things[0].opens = 'nothing'; }, 'there is no vein "nothing"'],
    ['a master in a land with none', (x) => { x.things[0].serves = ['master']; }, 'no hidden master lives in redDust'],
    ['somebody unknown who was met', (x) => { x.people[0].lines[1].when = [{ met: 'nobody', days: 1 }]; }, `${YARD_ID}.keeper lines[1].when: nobody here is called "nobody"`],
    ['a task that is none', (x) => { x.people[0].lines[1].when = [{ did: `${YARD_ID}.nothing` }]; }, 'there is no task'],
    ['an answer nobody can give', (x) => { x.changed![0].when = [{ chose: `${YARD_ID}.vote`, as: 'ours' }]; }, 'has no answer "ours", only his, hers'],
    ['a choice in a task without one', (x) => { x.changed![0].when = [{ chose: `${YARD_ID}.rope`, as: 'his' }]; }, 'has no choice in it'],
    ['a thing to read that is not there', (x) => { x.things[2].hidden!.until = [{ read: 'scroll' }]; }, 'no thing "scroll" here to read'],
    ['an item that is none', (x) => { x.things[3].hidden!.until = [{ has: 'no_such_thing' }]; }, 'no item "no_such_thing"'],
    ['standing where there is none', (x) => { x.standing = undefined; }, 'the place has no standing'],
    ['standing that asks for standing', (x) => { x.standing![2] = [{ standing: 1 }]; }, 'cannot ask for standing'],
    ['standing that asks the same twice', (x) => { x.standing![3] = [{ met: 'keeper', days: 2 }]; }, 'asks for the same twice'],
    ['a first line that waits', (x) => { x.people[0].lines.shift(); }, 'the first line is the stranger’s'],
    ['a line that hides those before it', (x) => { x.people[0].lines[1].when = undefined; }, 'no line before it is ever said'],
    ['weather the land never has', (x) => { x.people[0].lines[1].sky = ['snow']; }, 'the sky of redDust is never snow'],
    ['too many buttons', (x) => { x.people[0].asks = Array.from({ length: 6 }, (_, i) => ({ id: `a${i}`, ask: `Ask ${i}`, says: 'Yes.' })); }, 'has 10 buttons, and 8 fit'],
    ['too many paragraphs', (x) => { x.things[0].text[0].says = ['1', '2', '3', '4', '5']; }, 'has 5 paragraphs'],
    ['a page too long', (x) => { x.things[0].text[0].says = [long(901)]; }, 'is 901 letters long'],
    ['a label too long', (x) => { x.people[0].asks![0].ask = long(43); }, 'is 43 letters long'],
    ['a picture', (x) => { x.people[0].lines[0].says = 'Mind the rope 🪢'; }, `${YARD_ID} people[0].lines[0].says: has a picture`],
    ['a long dash', (_, t) => { t[0].end = 'The rope — round.'; }, `${YARD_ID}.rope end: has a long dash`],
    ['somebody who comes with nobody', (x) => { x.people[3].comes!.with = 'piper'; }, 'comes with "piper"'],
    ['two together on other days', (x) => { x.people[3].comes!.oneIn = 4; }, 'who comes one day in 3'],
    ['a name that is another in the plan', (x) => { x.people[0].name = 'Old Invented Wan'; }, 'is called Old Invented Wen in the plan'],
    ['a task nobody offers', (x) => { x.things[1].offers = undefined; }, `${YARD_ID}.jar: nobody and nothing offers it`],
    ['a task offered that is not there', (x) => { x.things[1].offers!.push(`${YARD_ID}.gone`); }, `${YARD_ID}.jars offers: there is no task`],
    ['a task its giver is never there for', (_, t) => { t[1].when!.hours = [20, 24]; }, 'can be taken up from 20 to 24'],
    ['pay beyond a day’s work', (_, t) => { t[0].pay = { stones: 21 }; }, 'pays what no day of work pays'],
    ['a gain no place may give', (_, t) => { t[1].gives = { item: 'nothing' }; }, 'gives what no place may give'],
    ['too many that teach', (_, t) => { t[0].gives = { body: true }; }, 'at most one in four'],
    ['a gift that is no item', (_, t) => { put(t[1].parts[0], 'gives', [[{ itemId: 'no_such_thing', qty: 1 }]]); }, 'no item "no_such_thing"'],
    ['two tasks that wait for each other', (_, t) => { t[0].when!.done = [`${YARD_ID}.vote`]; }, 'waits for something that waits for it'],
    ['a task in another land', (_, t) => { t[0].land = 'kunlun'; }, 'says it is in kunlun'],
    ['a sect that is none', (x) => { x.people[0].lines[1].when = [{ sect: 'lampSect' }]; }, 'there is no sect "lampSect"'],
    ['a rank no sect has', (x) => { x.people[0].lines[1].when = [{ sectRank: 9 }]; }, 'a sect’s ranks are 1 to 8'],
    ['a craft that is none', (x) => { put(x.people[0], 'works', [{ is: 'craft', craft: 'juggling' }]); }, 'there is no craft "juggling"'],
    ['a piece that is no bench’s', (x) => { x.people[0].works = [{ is: 'craft', craft: 'clay', pieces: ['clay.vase'] }]; }, '"clay.vase" is nothing that is made at a bench of clay'],
    ['two things left at one spot', (x) => { x.people[2].works = [{ is: 'leave', kind: 'pot', as: 'pot' }, { is: 'leave', kind: 'pot', as: 'pot' }]; }, 'two things are left at "pot"'],
    ['a flower no hive knows', (x) => { x.people[2].works = [{ is: 'leave', kind: 'hive', as: 'hive', what: ['rose'] }]; }, '"rose" is nothing for a hive'],
    ['a raw thing that is none', (x) => { x.people[2].works = [{ is: 'raw', raw: 'gold' }]; }, 'there is no raw thing "gold"'],
    ['too many works', (x) => { x.people[2].works = Array.from({ length: 9 }, () => ({ is: 'water' as const })); }, 'has 9 buttons, and 8 fit'],
    ['the thing itself, and nothing handed over', (_, t) => { t[1].use = { is: 'thing' }; }, 'nothing is handed over'],
    ['a gift for an answer that is none', (_, t) => { t[1].givesBy = { ours: { item: 'stone_cup' } }; }, 'gives something for an answer that is none'],
    ['a use with nothing kept', (_, t) => { t[0].use = { is: 'shelf', line: 'A rope.' }; }, `${YARD_ID}.rope use: a use, and nothing is kept`],
    ['a use for an answer that is none', (_, t) => { t[1].use = { ours: { is: 'shelf', line: 'A bell.' } }; }, '"ours" keeps nothing'],
    ['a keepsake shown to nobody', (_, t) => { t[1].use = { is: 'show', to: `${YARD_ID}.piper`, says: 'Ah.' }; }, 'there is nobody called "piper"'],
    ['a keepsake that opens nothing', (_, t) => { t[1].use = { is: 'opens', at: `${YARD_ID}.door`, says: 'Click.' }; }, 'opens nothing'],
    ['a way to nowhere', (_, t) => { t[1].use = { is: 'map', place: 'redDust:nowhere', name: 'Nowhere' }; }, 'there is no place "redDust:nowhere"'],
    ['a set of one that nobody asks for', (_, t) => { t[1].use = { is: 'set', set: 'bells' }; }, 'is the only one of the set "bells"'],
    ['a set nobody has', (x) => { x.people[0].lines[1].when = [{ set: 'bells', of: 2 }]; }, 'no keepsake is of the set "bells"'],
    ['a delivery that is paid as work too', (_, t) => { t[0].order = {}; }, 'is paid twice'],
    ['an order for what is no item', (_, t) => { t[0].pay = undefined; t[0].order = { wants: [{ itemId: 'no_such_thing', qty: 1 }] }; }, 'no board would take'],
    ['the same title twice', (_, t) => { t[0].title = t[1].title; }, 'two activities are called'],
    ['a task written twice', (_, t) => { t.push(structuredClone(t[0])); }, `${YARD_ID}.rope: is written twice`],
  ])('says %s', (_, change, says) => {
    expect(after(change).faults.join('\n')).toContain(says);
  });

  it('finds nothing wrong with works, and with a keepsake that opens something', () => {
    const told = after((x, t) => {
      x.people[2].works = [{ is: 'craft', craft: 'clay', teaches: true, pieces: undefined }, { is: 'leave', kind: 'kiln', as: 'kiln', what: ['clay.vase'] }, { is: 'raw', raw: 'blueClay', when: [{ craft: 'clay', rank: 1 }] }];
      x.people[3].faint = true;
      x.people[3].seen = [{ has: 'goose_feather' }];
      t[1].use = { is: 'opens', at: `${YARD_ID}.jars`, says: 'The bell fits the hook.' };
      x.things[3].hidden = { until: [{ used: t[1].id }] };
    });
    expect(told.faults).toEqual([]);
    expect(told.idle).toEqual([]);
  });

  it('lists every keepsake that does nothing yet, and calls none of them a fault', () => {
    expect(after().idle).toEqual([`${YARD_ID}.vote: a goat’s bell`, `${YARD_ID}.vote: a goat’s rope`]);
    expect(after((_, t) => { t[1].use = { his: { is: 'shelf', line: 'It still smells of goat.' } }; }).idle).toEqual([`${YARD_ID}.vote: a goat’s rope`]);
  });

  it('only notes what another writer has still to write, and what may be right as it is', () => {
    const told = after((x, t) => { t[0].when!.done = ['kunlun:inventedPeak.climb', 'lamp.errand.bowls']; x.people[0].lines = [{ says: 'Mind the rope.' }]; x.people[0].serves!.push('feast'); });
    expect(told.faults).toEqual([]);
    expect(told.notes.join('\n')).toMatch(/kunlun are not written yet[\s\S]*has one line only[\s\S]*does not promise "feast"|has one line only[\s\S]*does not promise "feast"[\s\S]*kunlun are not written yet/);
  });

  it('finds nothing wrong with the activities of the two first lands but that nobody offers them yet', () => {
    const { places } = JSON.parse(readFileSync('shared/world/places.json', 'utf8')) as Pick<World, 'places'>;
    const all = check(['azureFoothills', 'willowmere'].map((land) => ({ land, spots: [], tasks: DRAFTS.filter((t) => t.land === land), broken: [] })), { ...world(), places, tasks: new Map(TASKS.filter((t) => !SHIPPED_TASKS.includes(t)).map((t) => [t.id, t])) }); // what ships is a copy of a draft, not a second one
    const faults = [...all.values()].flatMap((x) => x.faults);
    // Only the drafts are looked at here, with no people: who offers them, and the other leaves about water with whoever asks for all
    // seven, are in the lands' own files, and lands.test.ts looks at everything together.
    const elsewhere = (x: string) => x.endsWith('nobody offers them') || (x.startsWith('willowmere:roofsBelow.notes use: ') && x.includes('the set "waterLeaves"'));
    expect(faults.filter((x) => !elsewhere(x))).toEqual([]);
    expect(faults).toHaveLength(4);
  });

  it('reads the names of people out of the plan, and not those of places', () => {
    expect(namesIn('About 40: Abbot Shi Wen, two brothers and Mother Tang of Lowcloud Landing. The Weighing House clerk.', new Set(['Lowcloud Landing', 'Weighing House']))).toEqual(['Abbot Shi Wen', 'Mother Tang']);
  });

  it('one land that cannot be read keeps nobody else from being read', async () => {
    for (const d of await loadDrafts()) expect(d).toMatchObject({ land: expect.any(String) as string, spots: expect.any(Array) as Spot[], tasks: expect.any(Array) as Task[], broken: expect.any(Array) as string[] });
  });
});

describe('playing an activity from start to end', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t); });
  afterEach(() => { for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id); vi.useRealTimers(); });
  it.each(YARD_TASKS.map((t) => [t.title, t] as const))('%s', (_, t) => playEveryWay(t));
  it('says when one cannot be', () => {
    const t: Task = { ...YARD_TASKS[0], id: `${YARD_ID}.never`, when: { sky: ['snow'] } };
    TASK_BY_ID.set(t.id, t);
    expect(() => playEveryWay(t)).toThrow('never opens');
    TASK_BY_ID.delete(t.id);
  });
});
