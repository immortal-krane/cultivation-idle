// What the map may set on its sheet: that every place there is has its spot, that what somebody has not learned is not in the answer,
// and that what the engine holds of the world agrees with the client's own plans.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error a plain script, run by hand as `node scripts/ship-map.mjs`
import { readMap, text } from '../../scripts/ship-map.mjs';
import { REGION_MAP_BY_ID } from '../data/map';
import { REALMS } from '../data/realms';
import type { GameState } from '../engine/state';
import { WALK_DAY_SEC } from '../data/time';
import * as steam from './engine';
import type { Depth } from './living/run';
import { EVENT_BY_ID, RUMOUR_OF } from './living/run';
import { factOf, factsOf, namedIn, PIN_KINDS, type PlaceFact, SAILS, STAIRS } from './mapFacts';
import { FACTS, type Guide, type Pin, pinOf, thereabouts, WIDE } from './mapMarks';
import { SHIPPED_FACTS } from './mapShipped';
import { BOATS } from './mapWords';
import { YARD, YARD_ID, YARD_TASKS } from './spots/invented';
import { SPOT_BY_ID } from './spots/run';
import { SHIPPED_SPOTS } from './spots/shipped';
import type { Spot } from './spots/types';
import { TASK_BY_ID } from './tasks/list';
import { addDefs } from './works/defs';

const UNITY = join('unity', 'AscendantDaoSteam', 'Assets');
const world = readMap() as Parameters<typeof factsOf>[0];
const all = factsOf(world);
const state = () => JSON.parse(steam.stateJson()) as GameState;
const guide = () => (JSON.parse(steam.mapWords()) as { guide: Guide }).guide;
const pin = (id: string): Pin | undefined => guide().pins.find((p) => p.id === id);

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 2;
  s.player.stage = 7;
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const been = (...ids: string[]) => (s: GameState) => { for (const id of ids) s.known.steps[`map.${id}`] = 2; };
const heard = (...ids: string[]) => (s: GameState) => { for (const id of ids) s.known.steps[`map.${id}`] = 1; };

const WHERE: PlaceFact = { at: [2000, -900], up: 40, reach: 30, kind: 'shop', zoom: 2, who: { keeper: [2003, -902], jars: [2004, -903], hatch: [2020, -905], door: [2030, -910] }, out: { three: [2600, -400] } };
/** The invented yard is in the world for one test, with these facts and this about it. */
function lay(fact: Partial<PlaceFact> = {}, change: (x: Spot) => void = () => {}): void {
  const x = structuredClone(YARD);
  change(x);
  SPOT_BY_ID.set(YARD_ID, x);
  FACTS.set(YARD_ID, { ...WHERE, ...fact });
}

describe('where the places are', () => {
  it('every one of the 393 laid out has a mark at its own spot in shared/world, and so has the staff hall', () => {
    const ids = Object.keys(world.laid);
    expect(ids).toHaveLength(393);
    expect([...ids, 'willowmere:willowStaffHall'].filter((id) => !all[id])).toEqual([]);
    expect(Object.keys(all)).toHaveLength(394);
    const s = state0();
    for (const [id, f] of Object.entries(all)) {
      const raw = world.places.find((p) => p.id === id)!;
      expect(Math.hypot(f.at[0] - raw.at[0], f.at[1] - raw.at[1]), `${id} lies where the plan has it`).toBeLessThan(150);
      expect(PIN_KINDS, id).toContain(f.kind);
      expect([0, 1, 2, 3], id).toContain(f.zoom);
      const land = id.slice(0, id.indexOf(':'));
      const made = pinOf(s, { id, land, depth: 'known', name: '', says: '', days: [], sign: '' }, f);
      if (f.never) { expect(made, id).toBeNull(); continue; }
      expect(made!.at.every(Number.isFinite), id).toBe(true);
      expect(made).toMatchObject({ id, land, state: 'known', kind: f.kind });
    }
  });

  it('every town is the mark the sheet has for it already, and the land’s own town is seen from the furthest', () => {
    const plan = (land: string) => JSON.parse(readFileSync(join(UNITY, 'World', 'Regions', `${land === 'azureFoothills' ? 'foothills' : land}.json`), 'utf8')) as { sites: { id: string; at?: number[] }[] };
    const towns = world.places.filter((p) => p.site !== undefined);
    expect(towns).toHaveLength(77);
    for (const t of towns) {
      const f = all[t.id], land = t.id.slice(0, t.id.indexOf(':'));
      expect(f.on, t.id).toBe(t.main ? 'arrival' : `town:${t.site}`);
      expect([f.kind, f.zoom], t.id).toEqual(t.main ? ['town', 0] : ['village', 1]);
      expect(plan(land).sites.some((x) => x.id === t.site), `${t.id} is in the client’s plan`).toBe(true);
    }
    expect(towns.filter((t) => t.main)).toHaveLength(16);
  });

  it('wanderers are never set on it, and what lies under the ground has its mark at the way in', () => {
    expect(Object.values(all).filter((f) => f.never)).toHaveLength(12);
    expect(all['willowmere:roofsBelow']).toMatchObject({ kind: 'under', under: true, mouth: [expect.any(Number), expect.any(Number)] });
    expect(all['cloudpiercer:sunkenStream']).toMatchObject({ kind: 'under', under: true });
    // An inn with a cellar is an inn.
    expect(all['willowmere:tipsyHeron'].kind).toBe('shop');
    expect(all['willowmere:tipsyHeron'].under).toBeUndefined();
    const p = pinOf(state0(), { id: 'willowmere:roofsBelow', land: 'willowmere', depth: 'known', name: '', says: '', days: [], sign: '' }, all['willowmere:roofsBelow'])!;
    expect(p.at).toEqual(all['willowmere:roofsBelow'].mouth);
    expect(p.notes[0]).toMatch(/way in/);
  });

  it('a district tells whom it lets in', () => {
    expect(all['blackwindMarsh:moonInner']).toMatchObject({ rank: 2 });
    expect(all['blackwindMarsh:moonInner'].part).toBeUndefined();
    expect(all['blackwindMarsh:moonCourt']).toMatchObject({ rank: 3, part: true });
    expect(all['azureFoothills:azureShelves'].rank).toBeUndefined(); // beds are no wall
    expect(REALMS[all['soulValley:lampInner'].realm!].name).toBe('Core Formation');
    expect(REALMS[all['soulValley:lampNeedles'].realm!].name).toBe('Nascent Soul');
    expect(REALMS[all['soulValley:lampWard'].realm!].name).toBe('Spirit Severing');
  });

  it('what ships is what shared/world says of the places that ship. After a new yes run `node scripts/ship-map.mjs`', () => {
    const ids = [...SHIPPED_SPOTS.map((x) => x.id), ...RUMOUR_OF.keys()];
    expect(ids.filter((id) => !SHIPPED_FACTS[id])).toEqual([]);
    expect(SHIPPED_FACTS).toEqual(JSON.parse(JSON.stringify(factsOf(world, Object.keys(SHIPPED_FACTS), namedIn(SHIPPED_SPOTS)))));
    expect(readFileSync('src/steam/mapShipped.ts', 'utf8').replaceAll('\r\n', '\n')).toBe(text(SHIPPED_FACTS));
    // Nobody and nothing that has no words yet, though it is laid out already, nor a place without a yes, not even where it is.
    for (const x of SHIPPED_SPOTS) for (const id of Object.keys(SHIPPED_FACTS[x.id].who ?? {})) expect(namedIn(SHIPPED_SPOTS)[x.id], `${x.id}.${id}`).toContain(id);
    expect(Object.keys(SHIPPED_FACTS).filter((id) => !ids.includes(id))).toEqual(['willowmere:willowStaffHall']);
  });

  it('knows the client’s own shapes, piers and stairs', () => {
    const kinds = /enum MarkKind \{([^}]*)\}/.exec(readFileSync(join(UNITY, 'Scripts', 'Game', 'MapPlan.cs'), 'utf8'))![1].split(',').map((x) => x.trim().toLowerCase());
    expect(kinds).toEqual([...PIN_KINDS]);
    const plan = (land: string) => JSON.parse(readFileSync(join(UNITY, 'World', 'Regions', `${land}.json`), 'utf8')) as { ferries?: { id: string; at: number[]; to: string }[]; stairs?: { id: string; name: string; points: number[][] }[] };
    const piers = SAILS.flatMap((x) => x.ends);
    expect(piers.map((p) => `${p.land} ${p.mark}`).sort()).toEqual(Object.entries(BOATS).flatMap(([land, all]) => Object.keys(all).map((m) => `${land} ${m}`)).sort());
    const ferries = Object.keys(BOATS).flatMap((l) => plan(l).ferries!);
    for (const x of SAILS) {
      const [a, b] = x.ends.map((e) => ferries.find((f) => Math.hypot(f.at[0] - e.at[0], f.at[1] - e.at[1]) < 2)!);
      expect([a?.to, b?.to], x.id).toEqual([b?.id, a?.id]);
    }
    for (const x of STAIRS) {
      const p = plan(x.land).stairs!.find((q) => q.id === x.id)!, ends = [p.points[0], p.points[p.points.length - 1]];
      expect([x.name, x.foot, x.head], x.id).toEqual([p.name, ...ends.map((e) => [e[0], e[1], Math.round(e[2])])]);
    }
    expect(STAIRS.map((x) => x.id).sort()).toEqual(['cloudpiercer', 'kunlun', 'thousandIsles'].flatMap((l) => plan(l).stairs!.map((q) => q.id)).sort());
  });
});

/** A cultivator who knows nothing, for what needs no engine. */
function state0(): GameState { open(); return state(); }

describe('what may be set on the sheet', () => {
  let undo: (() => void)[] = [];
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-11-04T10:00:00Z'));
    for (const t of YARD_TASKS) TASK_BY_ID.set(t.id, t);
  });
  afterEach(() => {
    for (const t of YARD_TASKS) TASK_BY_ID.delete(t.id);
    SPOT_BY_ID.delete(YARD_ID);
    FACTS.delete(YARD_ID);
    RUMOUR_OF.delete(YARD_ID);
    EVENT_BY_ID.delete('fair');
    for (const f of undo) f();
    undo = [];
    vi.useRealTimers();
  });

  it('of a place nobody has told them about there is nothing at all', () => {
    lay();
    open();
    expect(guide().pins).toEqual([]);
    expect(guide().goal).toBeUndefined();
    expect(steam.mapWords()).not.toContain('inventedYard');
    expect(steam.mapWords()).not.toContain('tipsyHeron');
  });

  it('heard of: its spot and its name, and what sort of place it is only when everybody knows that', () => {
    lay();
    RUMOUR_OF.set(YARD_ID, { of: YARD_ID, name: 'The Invented Yard', realm: 0, says: 'There is a yard.' });
    open(heard(YARD_ID));
    expect(guide().pins).toHaveLength(1);
    expect(pin(YARD_ID)).toMatchObject({ state: 'heard', kind: 'place', at: WHERE.at, groups: [], notes: [], today: '', soon: -1 });
    expect(pin(YARD_ID)!.up).toBeUndefined();
    lay({ plain: true });
    expect(pin(YARD_ID)).toMatchObject({ kind: 'shop', up: 40 });
  });

  it('guessed at: a spot that is not the place, never far enough off to lie, and nothing else', () => {
    lay({ plain: true, on: 'arrival', by: ['hour'], under: true, mouth: [2100, -900] });
    RUMOUR_OF.set(YARD_ID, { of: YARD_ID, name: 'The Invented Yard', as: 'a yard with a goat', realm: 0, says: 'Somewhere.' });
    open(heard(YARD_ID));
    const p = pin(YARD_ID)!;
    expect(p).toEqual({ id: YARD_ID, land: 'redDust', on: '', part: '', kind: 'place', name: 'a yard with a goat', state: 'about', at: p.at, zoom: 2, rank: 5, groups: [], shut: expect.any(String), today: '', soon: -1, notes: [] });
    expect(steam.mapWords()).not.toContain('Invented Yard');
    for (const [id, f] of Object.entries(all)) {
      const q = thereabouts(id, f.at), off = Math.hypot(q[0] - f.at[0], q[1] - f.at[1]);
      expect(off, id).toBeGreaterThan(50);
      expect(off, id).toBeLessThan(WIDE - 60);
      expect(thereabouts(id, f.at)).toEqual(q);
    }
  });

  it('known: what is kept there, and who keeps it in its streets, without what is hidden', () => {
    lay({}, (x) => { x.things[0].works = [{ is: 'craft', craft: 'clay' }]; });
    FACTS.get(YARD_ID)!.who!.stone = [1990, -890];
    open(been(YARD_ID));
    expect(pin(YARD_ID)).toMatchObject({ state: 'known', kind: 'shop', up: 40, groups: expect.arrayContaining(['trade', 'craft']) });
    // The jars stand beside the keeper, so the two are one mark.
    expect(pin(`${YARD_ID}.keeper`)).toMatchObject({ part: YARD_ID, kind: 'shop', zoom: 3, name: 'Market, Tea, Goods, Ferry, Beds', groups: ['trade', 'travel'] });
    expect(pin(`${YARD_ID}.stone`)).toMatchObject({ kind: 'craft', name: 'Clay' });
    expect(pin(`${YARD_ID}.hatch`)).toBeUndefined(); // the seat there is hidden until the stone is read
    expect(steam.mapWords()).not.toMatch(/Old Invented Wen/);
    open((s) => { been(YARD_ID)(s); s.known.read.push(`${YARD_ID}.stone`); });
    expect(pin(`${YARD_ID}.hatch`)).toMatchObject({ kind: 'drill', name: 'A quiet seat', groups: ['train'] });
  });

  it('shut to them, and why; and never a word of it while they have only heard of the place', () => {
    lay({ sect: 'bloodMoon', rank: 2, part: true });
    open(been(YARD_ID));
    expect(pin(YARD_ID)!.shut).toBe('The inner part is for those of the Blood Moon Palace, from Inner Disciple on.');
    open((s) => { been(YARD_ID)(s); s.sect.id = 'bloodMoon'; s.sect.rank = 2; });
    expect(pin(YARD_ID)!.shut).toBe('');
    lay({ realm: 5 });
    expect(pin(YARD_ID)!.shut).toMatch(/^It is for .*Spirit Severing.* and above\.$/);
    RUMOUR_OF.set(YARD_ID, { of: YARD_ID, name: 'The Invented Yard', realm: 0, says: 'There is a yard.' });
    open(heard(YARD_ID));
    expect(pin(YARD_ID)!.shut).toBe('');
    // A land above them is shut whatever they know of the place, as its own card says.
    const id = 'venomJungle:x', far = REGION_MAP_BY_ID.venomJungle;
    expect(far.realmReq).toBeGreaterThan(2);
    expect(pinOf(state(), { id, land: 'venomJungle', depth: 'heard' as Depth, name: 'X', says: '', days: [], sign: '' }, WHERE)!.shut).toMatch(/^The road there would kill you/);
  });

  it('a day that is on is said today, and the next one is counted', () => {
    lay();
    EVENT_BY_ID.set('fair', { id: 'fair', place: YARD_ID, name: 'Rope fair', on: { every: 7, day: 0 } });
    const at = (day: number) => open((s) => { been(YARD_ID)(s); s.time.worldSec = day * WALK_DAY_SEC + 100; });
    at(70);
    expect(pin(YARD_ID)).toMatchObject({ today: 'Rope fair', soon: 0, rank: 2, groups: expect.arrayContaining(['mine']) });
    at(75);
    expect(pin(YARD_ID)).toMatchObject({ today: '', soon: 2, rank: 3 });
  });

  it('a moving place says where it is today, and stands there when the layout knows the stop', () => {
    lay();
    undo.push(addDefs({ roams: [{ id: `${YARD_ID}.cart`, place: YARD_ID, name: 'The cart', days: 3, stops: [{ id: 'gate', near: 'by the gate', says: 'Here.' }, { id: 'well', near: 'at the well', says: 'There.' }] }] }));
    open((s) => { been(YARD_ID)(s); s.time.worldSec = 60 * WALK_DAY_SEC + 100; });
    expect(pin(YARD_ID)).toMatchObject({ kind: 'cart', at: WHERE.at, notes: ['The cart, today: by the gate. It goes on in 3 days.'] });
    lay({ out: { well: [2300, -700] } });
    open((s) => { been(YARD_ID)(s); s.time.worldSec = 65 * WALK_DAY_SEC + 100; });
    expect(pin(YARD_ID)).toMatchObject({ at: [2300, -700], notes: ['The cart, today: at the well. It goes on tomorrow.'] });
  });

  it('the thing in hand leads to its place, and to a far mark once only that one is left', () => {
    lay();
    const doing = (marks: string[]) => open((s) => { s.known.doing = { id: `${YARD_ID}.rope`, part: 0, marks, since: Date.now() }; });
    doing([]);
    expect(guide().goal).toMatchObject({ title: 'Carry the rope round', land: 'redDust', place: YARD_ID, at: WHERE.at });
    doing(['one', 'two']);
    expect(guide().goal!.at).toEqual([2600, -400]);
    expect(guide().pins).toEqual([]); // it leads there, and says nothing else of the place
  });

  it('draws a ride only between stops they have been to, and a lift only at a place they know', () => {
    lay({ rides: [{ id: 'lift', kind: 'lift', from: [2000, -900], to: [2010, -890], up: [0, 12] }, { id: 'cable', kind: 'cable', from: [2000, -900], to: [2060, -890], up: [0, 0] }] });
    undo.push(addDefs({ rides: [{ id: `${YARD_ID}.boat`, place: YARD_ID, name: 'The boat', by: 'boat', says: '', fare: 0, talk: [''], stops: [{ place: 'willowmere:tipsyHeron', name: 'The Tipsy Heron' }] }] }));
    open();
    expect(guide().lines.every((l) => l.kind === 'sail' && l.marks.length === 2)).toBe(true);
    expect(guide().lines).toHaveLength(SAILS.length);
    expect(guide().ways.map((w) => w.kind)).toEqual(STAIRS.map(() => 'stair'));
    open(been(YARD_ID));
    expect(guide().lines.map((l) => l.kind)).toEqual([...SAILS.map(() => 'sail'), 'cable']);
    expect(guide().ways.at(-1)).toEqual({ id: `${YARD_ID}.lift`, land: 'redDust', kind: 'lift', name: '', place: YARD_ID, marks: [], ends: [{ at: [2000, -900], lift: 0 }, { at: [2010, -890], lift: 12 }] });
    open(been(YARD_ID, 'willowmere:tipsyHeron'));
    expect(guide().lines.at(-1)).toMatchObject({ kind: 'ferry', from: WHERE.at, to: SHIPPED_FACTS['willowmere:tipsyHeron'].at });
  });

  it('sorts the sheet’s own marks finer than the words do, and what is not open yet not at all', () => {
    open((s) => { s.player.realm = 0; s.player.stage = 1; });
    const of = (land: string, id: string) => guide().groups.find((x) => x.land === land && x.id === id)?.groups;
    expect(of('azureFoothills', 'arrival')).toBeUndefined();
    open();
    expect(of('azureFoothills', 'arrival')).toContain('trade');
    expect(of('azureFoothills', 'sect:supreme')).toEqual(expect.arrayContaining(['sect', 'people']));
    expect(of('leviathanCoast', 'ferryPier')).toContain('travel');
    expect(of('kunlun', 'swordCourt')).toEqual(['danger']);
    expect(of('willowmere', 'willowStaffHall')).toEqual(['train']);
  });

  it('changes nothing by being asked, and a place with no plan has a plain fact', () => {
    lay();
    open(been(YARD_ID));
    const before = steam.stateJson();
    guide();
    expect(steam.stateJson()).toBe(before);
    expect(factOf({ id: 'a:b', at: [1.4, 2.6], reach: 10 })).toEqual({ at: [1, 3], reach: 10, kind: 'place', zoom: 2 });
  });
});
