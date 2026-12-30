// The houses of learning, faith, farming and living (drafts/learning*.ts and their kinds in uses.ts): how their definitions are
// written, that everything a thing promises can be had, and that every page behind them opens. Drafts, put into the game here only.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REGION_MAP_BY_ID } from '../../data/map';
import type { RoomCame } from '../doorRoom';
import * as steam from '../engine';
import type { Ask, Spot } from '../spots/types';
import { nextDay, open, setClock, state } from '../tasks/playing';
import { addDefs, emptyDefs } from '../works/defs';
import { moreFaults, workFault, type With } from '../works/faults';
import { DEF_LISTS, type Defs } from '../works/types';
import { DEFS } from './drafts/learning';
import { ROOM_BY_ID } from './run';
import type { RoomAct, RoomThing } from './types';
import { ROOM_KINDS } from './uses';
import { addedDefs } from './waiting';

const MINE = ['arena', 'shrine', 'library', 'sect', 'home', 'farm', 'barn', 'cavern', 'academy', 'chamber', 'pavilion', 'exam', 'discipline', 'clanhall', 'garden', 'stable', 'nursery', 'bathhouse'];
const kinds = ROOM_KINDS.filter((k) => MINE.includes(k.id));
const acts = kinds.flatMap((k) => k.things.flatMap((x) => (x.does ?? []).map((a) => ({ k, x, a }))));
/** With what the owner has said yes to since (waiting.ts) for these houses; the crafts’ and shops’ are in houses.test.ts. */
const defs: Defs = { ...emptyDefs(), ...DEFS, grounds: [...(DEFS.grounds ?? []), ...(addedDefs().grounds ?? []).filter((d) => JSON.stringify(kinds).includes(`"${d.id}"`))] } as Defs;
const uses = acts.filter((y): y is typeof y & { a: Extract<RoomAct, { is: 'use' }> } => y.a.is === 'use');
/** What the lands' own places teach. */
const theirs = (JSON.parse(readFileSync('docs/world-plan/improve/topics.json', 'utf8')) as { id: string }[]).map((t) => t.id);
const asksOf = (): Ask[] => [...defs.grounds.flatMap((g) => g.depths.flatMap((d) => d.when ?? [])), ...defs.libraries.flatMap((l) => l.floors.flatMap((f) => f.when ?? [])), ...[...defs.inns.flatMap((i) => i.rooms), ...defs.pools.flatMap((p) => p.pools)].flatMap((r) => r.when ?? [])];

describe('what the houses of learning lead to', () => {
  it('is written as the second layer wants it', () => {
    const wrong: string[] = [], place = 'azureFoothills:house';
    const x: With = {
      bad: (at, why) => wrong.push(`${at}: ${why}`), note: () => {}, asks: () => {}, task: () => undefined, places: new Set([place]), events: new Set(),
      defs: { ...defs, topics: [...defs.topics, ...theirs.map((id) => ({ id, place, name: id, says: id }))] },
    };
    const spot: Spot = { id: place, people: [], things: [] };
    const here = Object.fromEntries(DEF_LISTS.map((k) => [k, (defs[k] as { id: string; place: string }[]).map((d) => { if (d.place) wrong.push(`${d.id} has a place`); return { ...d, place }; })]));
    moreFaults({ id: place, ...here } as never, spot, x);
    for (const k of kinds) {
      const things = k.things.map((t) => ({ id: t.id, name: t.name, use: t.use, text: [], works: (t.does ?? []).flatMap((a) => (a.is === 'use' ? [a.work] : [])) }));
      for (const t of things) for (const w of t.works) { const why = workFault(w as never, { ...spot, things } as never, x); if (why) wrong.push(`${k.id}/${t.id}: ${why}`); }
    }
    expect(wrong).toEqual([]);
    const ids = DEF_LISTS.flatMap((k) => (defs[k] as { id: string }[]).map((d) => d.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('is written in the voice of the game', () => {
    const text = JSON.stringify([kinds, defs]);
    expect(text.match(/.{20}(—| – |undefined|TODO|\p{Extended_Pictographic}).{0,20}/u)?.[0]).toBeUndefined();
    expect(text.match(/.{20}[A-Za-z]'[A-Za-z].{0,20}/)?.[0]).toBeUndefined();
  });

  it('asks only for what can be had somewhere', () => {
    const topics = new Set([...theirs, ...defs.topics.map((t) => t.id)]), lent = new Set(defs.lenders.flatMap((l) => l.things.map((t) => t.id)));
    // A house's own ladder, eye or friend is kept town by town, and an ask knows only its bare name: none of these may be asked for.
    for (const a of asksOf()) {
      expect(Object.keys(a).some((k) => ['realm', 'sense', 'sect', 'sectRank', 'knows', 'studied', 'lent'].includes(k)), JSON.stringify(a)).toBe(true);
      if ('knows' in a) expect(topics, a.knows).toContain(a.knows);
      if ('studied' in a) expect(defs.writings.map((w) => w.id)).toContain(a.studied);
      if ('lent' in a) expect(lent, a.lent).toContain(a.lent);
    }
    // Each topic of a house is learned in one and of use in another place; each thing lent is of use.
    const taught = JSON.stringify([defs.eyes.map((e) => e.gives), defs.writings.map((w) => w.study), defs.grounds.map((g) => g.depths.map((d) => d.topic))]);
    for (const t of defs.topics) { expect(taught, t.id).toContain(t.id); expect(asksOf().some((a) => 'knows' in a && a.knows === t.id), t.id).toBe(true); }
    for (const id of lent) expect(asksOf().some((a) => 'lent' in a && a.lent === id), id).toBe(true);
  });

  it('leaves no definition that no house leads to', () => {
    const led = JSON.stringify(uses.map((y) => y.a.work)) + JSON.stringify(defs.libraries) + JSON.stringify(defs.contests);
    for (const k of DEF_LISTS) if (k !== 'topics') for (const d of defs[k] as { id: string }[]) expect(led, d.id).toContain(`"${d.id}"`);
  });

  it('gives insight, body or an art in no more than one in four', () => {
    const list = DEF_LISTS.flatMap((k) => (k === 'topics' ? [] : (defs[k] as { id: string }[])));
    const rich = list.filter((d) => /"(insight|body|art)":/.test(JSON.stringify(d).replace('"by":{"body":true}', '')));
    expect(rich.length / list.length, rich.map((d) => d.id).join(' ')).toBeLessThanOrEqual(0.25);
  });
});

describe('the library', () => {
  it('has fifteen real books and more, of every kind, two of them damaged and one chained', () => {
    const main = defs.libraries.find((l) => l.id === 'house.library')!, books = main.floors.flatMap((f) => f.books).map((id) => defs.writings.find((w) => w.id === id)!);
    expect(books.length).toBeGreaterThanOrEqual(15);
    expect(new Set(books.map((b) => b.kind)).size).toBe(13);
    expect([books.filter((b) => b.damaged).length, books.filter((b) => b.chained).length]).toEqual([2, 1]);
    for (const b of defs.writings) {
      expect(b.pages.length, b.id).toBeGreaterThanOrEqual(3);
      expect(b.pages.length, b.id).toBeLessThanOrEqual(6);
      for (const p of b.pages) expect(p.length, `${b.id}: ${p.slice(0, 40)}`).toBeGreaterThanOrEqual(200);
    }
    expect(main.floors.map((f) => f.when)).toEqual([undefined, [{ realm: 1 }], [{ realm: 3 }]]);
  });
});

describe('the arena', () => {
  it('has eight regulars or more, and none of the four ways beats them all', () => {
    const l = defs.ladders.find((d) => d.id === 'house.arenaLadder')!;
    expect(l.rungs.length).toBeGreaterThanOrEqual(8);
    expect(new Set(l.rungs.map((r) => r.right)).size).toBe(4);
    for (let i = 1; i < l.rungs.length; i++) expect(l.rungs[i].right, l.rungs[i].name).not.toBe(l.rungs[i - 1].right);
  });
});

describe('played', () => {
  let undo = () => {};
  const speak = (id: string) => JSON.parse(steam.speak('room', id)) as RoomCame;
  const answer = (id: string, button: string) => JSON.parse(steam.answer('room', id, button)) as RoomCame;
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); undo = addDefs(defs); for (const k of ROOM_KINDS) ROOM_BY_ID.set(k.id, k); });
  afterEach(() => { for (const k of ROOM_KINDS) ROOM_BY_ID.delete(k.id); undo(); vi.useRealTimers(); });
  const rich = (land: string, realm = 4) => open(land, [], realm, (s) => { s.spiritStones = 5000; s.tutorial.announced.push('world', 'sect', 'skill:cuisine', 'skill:farming', 'skill:forging'); s.known.people[`${land}:room.town.homes`] = { met: 9, day: 0 }; });
  const word = (x: RoomThing, id: string) => x.uses?.[0] ?? id;
  /** What stands there: a thing of one land only (the posts in the war tunnels) is asked for in that land. */
  const standing = (k: { things: RoomThing[] }, land: string) => k.things.filter((x) => !x.lands || x.lands.includes(land));

  it('every thing in every land shows its page, with no more buttons than fit', () => {
    const seen = new Set<string>();
    for (const land of Object.keys(REGION_MAP_BY_ID)) {
      rich(land);
      for (const k of kinds) for (const x of standing(k, land)) {
        const page = speak(`${land}/town/${word(x, k.id)}/${x.id}@12#3`).page!;
        expect(page, `${land} ${k.id}/${x.id}`).toBeTruthy();
        expect(page.buttons.length, `${land} ${k.id}/${x.id}`).toBeLessThanOrEqual(8);
        for (const b of page.buttons) seen.add(`${k.id}/${x.id} ${b.id}`);
      }
    }
    for (const k of kinds) for (const x of k.things) if (x.lands) expect([...seen].some((id) => id.startsWith(`${k.id}/${x.id} `)), `${k.id}/${x.id} stands in one land and was seen there`).toBe(true);
    // Nothing that a thing leads to is hidden everywhere: a wrong land or a name that is none would be.
    for (const k of kinds) for (const x of k.things) (x.does ?? []).forEach((a, i) => { if (a.is === 'use' && !a.uses) expect([...seen], `${k.id}/${x.id} ${i}`).toContain(`${k.id}/${x.id} do:${i}`); });
  }, 60_000);

  it('every page behind them opens', () => {
    const lands = ['azureFoothills', 'emberWastes', 'venomJungle', 'frostpeak', 'soulValley', 'blackwindMarsh', 'willowmere', 'southernWilds', 'fallenBattlefield'];
    for (const land of lands) {
      rich(land);
      for (const k of kinds) for (const x of standing(k, land)) {
        const id = `${land}/town/${word(x, k.id)}/${x.id}@12#3`;
        for (const b of speak(id).page!.buttons.filter((y) => y.can && /^do:\d+$/.test(y.id))) {
          const a = x.does![Number(b.id.slice(3))];
          if (a.is !== 'use' && a.is !== 'slip' && a.is !== 'offer') continue;
          const c = answer(id, b.id);
          expect(c.page?.title || c.toast, `${id} ${b.label}`).toBeTruthy();
          expect(c.page ? c.page.text.join('').length + c.page.buttons.length : 1, `${id} ${b.label}`).toBeGreaterThan(1);
        }
      }
    }
  }, 60_000);

  it('a disciple of the sect that holds the land may do what a guest is told he may not', () => {
    rich('azureFoothills');
    const at = 'azureFoothills/town/sect/rack@12#3', first = () => speak(at).page!.buttons.find((b) => b.id === 'do:0')!;
    expect(first()).toMatchObject({ can: false, under: 'That is for disciples of this sect.' });
    open('azureFoothills', [], 4, (s) => { s.sect.id = 'azureCloud'; s.sect.rank = 0; });
    expect(first().can).toBe(true);
    // No sect holds Willowmere, and so nothing is said there of its disciples.
    rich('willowmere');
    expect(speak('willowmere/town/sect/rack@12#3').page!.buttons.some((b) => b.id === 'do:0')).toBe(false);
  });

  it('a slip is the same all day, costs nothing, and is another in time', () => {
    rich('azureFoothills');
    const at = 'azureFoothills/town/shrine/desk@12#3', i = kinds.find((k) => k.id === 'shrine')!.things.find((x) => x.id === 'desk')!.does!.findIndex((a) => a.is === 'slip');
    const draw = () => answer(at, `do:${i}`).page!.text[0], was = state().spiritStones;
    const one = draw();
    expect(draw()).toBe(one);
    const days = new Set([one]);
    for (let d = 0; d < 12; d++) { nextDay(); days.add(draw()); }
    expect(days.size).toBeGreaterThan(3);
    expect(state().spiritStones).toBe(was);
  });

  it('a candle at the shrine is given once a day, and counts once in a town', () => {
    open('azureFoothills', [], 4, (s) => { s.bank.furn_waxCandle = 3; });
    const at = 'azureFoothills/town/shrine/bowl@12#3', karma = state().player.karma, left = () => state().bank.furn_waxCandle ?? 0;
    answer(at, 'do:1');
    expect(left()).toBe(3);
    answer(at, 'do:1>give');
    expect([left(), state().player.karma]).toEqual([2, karma + 1]);
    answer(at, 'do:1>give');
    expect(left()).toBe(2);
    nextDay();
    answer(at, 'do:1>give');
    expect([left(), state().player.karma]).toEqual([1, karma + 1]);
  });
});
