// What is meant to last. A house and a boat of one's own: given once, kept by the save and by the next life. What only a sect's people
// may do: for those of it, for others, and for those who left. What a place looks like after what was done there: it comes true, is
// still so after a load, is never taken back, and no two things stand in one another.
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REGION_MAP_BY_ID } from '../../data/map';
import { SECT_RANKS } from '../../data/sects';
import { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { endLife, rebirthState } from '../../engine/systems/legacy';
import type { RoomCame } from '../doorRoom';
import * as steam from '../engine';
import { LIVING } from '../living/list';
import { saidId } from '../living/run';
import { ROOM_BY_ID } from '../rooms/run';
import { all, landOf, lastChoice } from '../spots/run';
import type { Ask, Changed, Spot } from '../spots/types';
import { TASK_BY_ID } from '../tasks/list';
import { answer, later, open, reopen, setClock, speak, state } from '../tasks/playing';
import { isDone, whyNot } from '../tasks/run';
import type { Task } from '../tasks/types';
import { addDefs } from '../works/defs';
import { Reach } from './reach';
import { base, byLand, defs, LANDS, rooms, spots, taskBy, tasks } from './world';

const added: string[] = [];
const put = (...list: Task[]) => { for (const t of list) if (!TASK_BY_ID.has(t.id)) { TASK_BY_ID.set(t.id, t); added.push(t.id); } };
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  setClock();
});
afterEach(() => { for (const id of added.splice(0)) TASK_BY_ID.delete(id); vi.useRealTimers(); });

describe('a house and a boat of one’s own', () => {
  const own = (s: GameState) => [s.kept.house, s.kept.boat.own];
  it.each(['house', 'boat'] as const)('no activity that gives a %s is done twice', (what) => {
    const from = tasks.filter((t) => t.owns === what);
    expect(from.length).toBeGreaterThan(0);
    expect(from.filter((t) => t.again).map((t) => t.id)).toEqual([]);
  });
  it('who builds a boat in two places has one, with all that was fitted to it', () => {
    const both: Task[] = ['one', 'two'].map((w) => ({ id: `trial.${w}`, title: 'A hull', land: 'willowmere', owns: 'boat', asks: ['Push.'], parts: [{ is: 'marks', marks: [{ id: 'a' }] }] }));
    put(...both);
    open('willowmere');
    const build = (t: Task) => { answer(`${t.id}@12`, 'begin'); later(2); return answer(`${t.id}@12`, 'did:a'); };
    build(both[0]);
    const s = state(); s.kept.boat.sail = true; reopen(s);
    expect(build(both[1]).toast).not.toBe('');
    expect([state().kept.boat, both.map((t) => state().known.steps[t.id])]).toEqual([s.kept.boat, [1, 1]]);
  });
  it.each(['house', 'boat'] as const)('a %s is theirs at the end and not before, once, after a load, and in the next life', (what) => {
    const t: Task = { id: `trial.${what}`, title: 'Mine', land: 'willowmere', owns: what, asks: ['Push.'], parts: [{ is: 'marks', marks: [{ id: 'a' }, { id: 'b' }] }] };
    put(t);
    open('willowmere');
    const id = `${t.id}@12`, press = (b: string) => { later(2); return answer(id, b); };
    press('begin'); press('did:a');
    expect(own(state())).toEqual([false, false]);
    press('did:b');
    const mine = [what === 'house', what === 'boat'];
    expect(own(state())).toEqual(mine);
    press('did:b'); press('begin');
    expect(speak(id).notes.join(' ') + own(state()).join()).toContain(mine.join());
    reopen(state());
    expect(own(state())).toEqual(mine);
    const g = new Game(state(), 'test');
    expect([g.takeHouse(), g.takeBoat()]).toEqual([what !== 'house', what !== 'boat']); // what they have is not given again
    expect([g.takeHouse(), g.takeBoat()]).toEqual([false, false]);
    endLife(g, 'oldAge');
    expect(own(rebirthState(g.state)!)).toEqual([true, true]);
  });
});

describe('Shipwright Gong', () => {
  const gong = tasks.find((t) => t.id === 'thousandIsles:keelrest.boat')!, id = `${gong.id}@12`;
  const build = (had: Partial<GameState['kept']['boat']>, last = 'broad') => {
    put(...gong.when!.done!.map((d) => taskBy.get(d)!), gong);
    open('thousandIsles', gong.when!.done, 5, (s) => { Object.assign(s.kept.boat, had); });
    answer(id, 'begin');
    let said = '';
    for (let i = 0; i < 9 && !isDone(state(), gong); i++) said = answer(id, speak(id).buttons.filter((b) => b.id.startsWith('choose:')).sort((a, b) => Number(b.id.includes(last)) - Number(a.id.includes(last)))[0].id).page?.text.join('\n') ?? '';
    expect(isDone(state(), gong)).toBe(true);
    return said;
  };
  it('gives a boat to whoever has none', () => {
    expect(build({})).not.toContain(gong.better!.end);
    expect(state().kept.boat).toMatchObject({ own: true, sail: false, tank: false, lantern: false });
  });
  it.each([[{}, 'lantern'], [{ lantern: true }, 'sail'], [{ lantern: true, sail: true }, 'tank'], [{ lantern: true, sail: true, tank: true }, '']] as const)('makes the one that they have better, %j', (has, now) => {
    const said = build({ own: true, ...has });
    expect(said).toContain(gong.better!.end);
    expect(said.length).toBeLessThanOrEqual(699);
    for (const [k, words] of gong.better!.fits) expect(said.includes(words)).toBe(k === now);
    reopen(state());
    expect(state().kept.boat).toMatchObject({ own: true, ...has, ...(now && { [now]: true }) });
  });
});

describe('what only a sect’s people may do', () => {
  const of = (sect: string | null, rank = 0) => (s: GameState) => { s.sect.id = sect; s.sect.rank = rank; };
  const HALL = 'azureFoothills/cloudrest/sect', SECT = REGION_MAP_BY_ID.azureFoothills.heldBy!;
  const press = (id: string, b: string) => JSON.parse(steam.answer('room', id, b)) as RoomCame;
  const buttons = (id: string) => (JSON.parse(steam.speak('room', id)) as RoomCame).page?.buttons ?? [];
  let away = (): void => {};
  beforeEach(() => { away = addDefs(defs); for (const k of rooms) ROOM_BY_ID.set(k.id, k); });
  afterEach(() => { away(); for (const k of rooms) ROOM_BY_ID.delete(k.id); });
  it('in a sect’s hall is refused to others with the hall’s own words, and to those who left, and never to its own', () => {
    const rack = rooms.find((k) => k.id === 'sect')!.things.find((t) => t.id === 'rack')!, n = rack.does!.findIndex((a) => a.is === 'use' && a.work.is === 'borrow'), bout = rack.does!.findIndex((a) => a.is === 'use' && a.work.is === 'contest');
    const at = `${HALL}/rack@8#4`, not = rack.does![n].wants!.not, higher = rack.does![bout].wants!;
    const tries = (who: (s: GameState) => void, i: number) => { open('azureFoothills', [], 4, who); return press(at, `do:${i}`); };
    open('azureFoothills', [], 4, of(SECT));
    expect(buttons(at).length).toBeGreaterThan(2);
    for (const who of [of(null), of('bloodMoon', 8), of(null, 3)]) expect(tries(who, n).toast).toBe(not);
    expect(tries(of(SECT), n)).toMatchObject({ toast: expect.not.stringContaining(not) as string, page: expect.anything() as unknown });
    expect([higher.member, tries(of(SECT, 0), bout).toast, tries(of(SECT, 1), bout).toast === higher.not]).toEqual([1, higher.not, false]);
  });
  const gated = tasks.filter((t) => t.when?.sect || t.when?.sectRank);
  it('an activity of a sect or a rank is refused to others and to those below, by name, and to nobody else for that', () => {
    expect(gated.length).toBeGreaterThan(10);
    open('willowmere', [], 12);
    const s = state(), find = (id: string) => taskBy.get(id), told = (t: Task, sect: string | null, rank: number) => { of(sect, rank)(s); return /^This is for (the |[A-Z]).*(own|above)\.$/.test(whyNot(s, t, 12, find)); };
    const wrong: string[] = [];
    for (const t of gated) {
      s.map.regionId = t.land;
      const w = t.when!, sect = w.sect ?? 'azureCloud', least = w.sectRank ?? 0, other = sect === 'nineStar' ? 'azureCloud' : 'nineStar';
      // `craft` and `realm` are told with the same beginning, and are no matter of the sect.
      const clean: Task = { ...t, when: { sect: w.sect, sectRank: w.sectRank } };
      if (!told(clean, null, 0)) wrong.push(`${t.id} lets in whoever is of no sect`);
      if (w.sect && !told(clean, other, 8)) wrong.push(`${t.id} lets in another sect`);
      if (least > 0 && !told(clean, sect, least - 1)) wrong.push(`${t.id} lets in a rank too low`);
      if (told(clean, sect, least) || told(clean, sect, SECT_RANKS.length - 1)) wrong.push(`${t.id} turns away its own`);
    }
    expect(wrong).toEqual([]);
  });
  it('words and works that wait for a sect or a rank go away when it is left, and come back with it', () => {
    open('willowmere');
    const s = state(), spot = spots[0], ask: Ask[] = [{ sect: 'azureCloud' }, { sectRank: 2 }];
    const now = (sect: string | null, rank: number) => { of(sect, rank)(s); return ask.map((a) => all(s, spot, [a])); };
    expect([now('azureCloud', 2), now('azureCloud', 1), now('nineStar', 4), now(null, 4), now('azureCloud', 3)]).toEqual([[true, true], [true, false], [false, true], [false, false], [true, true]]);
  });
});

/** What passes by itself and comes again: a day that is held, a season, a stall that travels, a secret realm's hours. */
const PASSES = ['event', 'season', 'stop', 'open'];
const kindOf = (a: Ask) => Object.keys(a).find((k) => !['days', 'as', 'of', 'tier', 'at', 'rank', 'who'].includes(k))!;
const lasts = (c: Changed) => c.when.every((a) => !PASSES.includes(kindOf(a)));
const each = spots.flatMap((spot) => (spot.changed ?? []).map((c) => ({ spot, c, at: `${spot.id}.${c.id}` })));

describe('what a place looks like after what was done there', () => {
  it('waits for something that is never taken back, unless it is a day, a season or a stall', () => {
    // Having a thing in the ring, being of a sect or having something on loan ends again, and with it what was to last.
    const LASTING = ['met', 'did', 'chose', 'read', 'used', 'owns', 'bond', 'knows', 'course', 'rung', 'depth', 'eye', 'studied', 'won', 'supplied', 'standing', 'made', 'craft', 'set', 'board'];
    expect(each.length).toBeGreaterThan(300);
    expect(each.flatMap(({ c, at }) => c.when.filter((a) => ![...LASTING, ...PASSES].includes(kindOf(a))).map((a) => `${at} waits for ${JSON.stringify(a)}, which comes and goes`))).toEqual([]);
    // A choice is made once: an activity that is done again asks for none (tasks/run.ts, taskFaults).
    expect(tasks.filter((t) => t.again && lastChoice(t)).map((t) => t.id)).toEqual([]);
  });
  it('has one name for one thing in one place', () => {
    expect(spots.flatMap((s) => (s.changed ?? []).filter((c, i, l) => l.findIndex((x) => x.id === c.id) !== i).map((c) => `${s.id}.${c.id} is there twice`))).toEqual([]);
  });
  const reach = new Reach({ spots, tasks: taskBy, given: new Set(base.map((t) => t.id)), defs, rooms, events: LIVING.events, hearsay: new Set(LIVING.rumours.map(saidId)) });
  const never = reach.never().filter((v) => / changed\./.test(v));
  it.each(LANDS)('comes true for somebody, in %s', (land) => { expect(byLand(never).get(land)).toEqual([]); });

  /** Their deeds and choices written down as the game writes them. */
  const did = (s: GameState, t: Task, as?: string) => { put(t); s.known.steps[t.id] = t.parts.length; if (as) s.known.chose[lastChoice(t)] = as; };
  it.each(LANDS)('is not there before, is there after, and is still there after a load and in the next life, in %s', (land) => {
    open(land);
    const s = state(), here = each.filter(({ spot, c }) => landOf(spot) === land && lasts(c) && c.when.every((a) => 'did' in a || 'chose' in a));
    expect(here.filter(({ spot, c }) => { put(...c.when.map((a) => taskBy.get('did' in a ? a.did : (a as { chose: string }).chose)!)); return all(s, spot, c.when); }).map((x) => x.at)).toEqual([]);
    const wrong: string[] = [];
    for (const { spot, c, at } of here) {
      const is = structuredClone(s);
      for (const a of c.when) did(is, taskBy.get('did' in a ? a.did : (a as { chose: string }).chose)!, 'chose' in a ? a.as : undefined);
      if (!all(is, spot, c.when)) wrong.push(`${at} is not there after it was done`);
      reopen(is);
      if (!all(state(), spot, c.when)) wrong.push(`${at} is gone after a load`);
    }
    expect(wrong).toEqual([]);
  }, 60_000);

  it.each(LANDS)('never stands in something else that is there at the same time, in %s', (land) => {
    const file = `shared/world/spots/${land}.json`;
    if (!readdirSync('shared/world/spots').includes(`${land}.json`)) return;
    interface Laid { id: string; at?: [number, number]; up?: number; model?: string }
    const places = (JSON.parse(readFileSync(file, 'utf8')) as { places: Record<string, { run?: { changed?: Laid[] } }> }).places;
    /** Never both: two answers to one question, two seasons, or one that goes away as the other comes. */
    const parted = (spot: Spot, a: Laid, b: Laid): boolean => {
      const parts = (x: Laid) => x.id.split('+'), whens = (x: Laid): Ask[] => parts(x).filter((p) => !p.startsWith('not:')).flatMap((p) => spot.changed?.find((c) => c.id === p)?.when ?? []);
      if (parts(a).some((p) => parts(b).includes(p.startsWith('not:') ? p.slice(4) : `not:${p}`))) return true;
      const upTo = (ids: string[]): string[] => ids.flatMap((d) => [d, ...upTo(taskBy.get(d)?.when?.done ?? [])]), deeds = (all: Ask[]) => all.flatMap((x) => ('did' in x ? [x.did] : []));
      // Gone once X has come, and the other comes only after X.
      const over = (x: Laid, y: Laid) => parts(x).some((p) => p.startsWith('not:') && deeds(spot.changed?.find((c) => c.id === p.slice(4))?.when ?? []).some((d) => upTo(deeds(whens(y))).includes(d)));
      if (over(a, b) || over(b, a)) return true;
      return whens(a).some((x) => whens(b).some((y) => ('chose' in x && 'chose' in y && x.chose === y.chose && x.as !== y.as) || ('season' in x && 'season' in y && x.season !== y.season)));
    };
    const wrong: string[] = [];
    for (const [short, p] of Object.entries(places)) {
      const spot = spots.find((x) => x.id === `${land}:${short}`), laid = (p.run?.changed ?? []).filter((x) => x.at && x.model);
      if (spot) laid.forEach((a, i) => { for (const b of laid.slice(i + 1)) if (Math.hypot(a.at![0] - b.at![0], a.at![1] - b.at![1]) < 0.3 && Math.abs((a.up ?? 0) - (b.up ?? 0)) < 0.3 && !parted(spot, a, b)) wrong.push(`${spot.id}: ${a.id} (${a.model}) and ${b.id} (${b.model}) stand in one another`); });
    }
    expect(wrong).toEqual([]);
  });
});
