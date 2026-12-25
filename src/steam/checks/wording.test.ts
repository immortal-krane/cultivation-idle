// What the player reads of the whole world, as it is written and as the pages put it together: no name that is the program's own
// (beastTaming, herbGathering, waterLeaves, spirit_grass, redDust:yard), no day or month of our world, and nothing that runs off its page.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { REGION_MAP_BY_ID } from '../../data/map';
import { UNLOCKS } from '../../data/unlocks';
import { WALK_DAY_SEC } from '../../data/time';
import { Game } from '../../engine/game';
import { fairGain, type Gain } from '../../engine/systems/knownGain';
import { spotHome, spotPress } from '../doorSpot';
import { LIVING } from '../living/list';
import type { Came, Page } from '../page';
import { landOf, SPOT_BY_ID } from '../spots/run';
import { TASK_BY_ID } from '../tasks/list';
import { open, setClock, state } from '../tasks/playing';
import { addDefs } from '../works/defs';
import { byLand, defs, GROUPS, LANDS, rooms, spots, tasks } from './world';

const PAGE = 900, LABEL = 42, TOAST = 329;
/** What is wrong with something that is read, or empty. */
function wrong(t: string): string {
  const own = /\b[a-z]+[A-Z]\w*|\b[a-z]+_[a-z_]+\b|\b[A-Za-z]+:[a-z][A-Za-z]*\.?\w*|\{\w*\}|undefined|\bNaN\b|\[object|\bnull\b/.exec(t);
  if (own) return `says "${own[0]}"`;
  const ours = /\b(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)days?\b|\b(?:January|February|April|June|July|August|September|October|November|December)\b|\b(?:in|of|by|since|until|last|next|early|late) (?:March|May)\b/.exec(t);
  return ours ? `names our calendar: "${ours[0]}"` : '';
}
const short = (t: string): string => (t.length > 90 ? `${t.slice(0, 90)}…` : t);

describe('the check itself', () => {
  it('sees a name of the program and one of our days, and lets plain words be', () => {
    for (const t of ['It is a lesson in beastTaming.', 'Your herbGathering moves on.', 'It wants 2 spirit_grass.', 'waterLeaves', 'Go to redDust:yard.keeper', 'Come on Monday.', 'It snows in March.', 'You have NaN.', 'In {land}.']) expect(wrong(t), t).not.toBe('');
    for (const t of ['“Mind the rope,” she says: it is older than I am.', 'You may sit.', 'They march at dawn.', 'It costs 1,200 spirit stones.', 'A sun day, and a moon day.']) expect(wrong(t), t).toBe('');
  });
});

describe('every word as it is written', () => {
  const out: string[] = [];
  let seen = 0;
  /** The names that stand under these are read, however short. */
  const READ = new Set(['name', 'label', 'title', 'sub', 'who', 'use', 'ask', 'says', 'kind']);
  const walk = (at: string, x: unknown, key = ''): void => {
    if (typeof x === 'string') { if (/\s/.test(x) || READ.has(key)) { seen++; const no = wrong(x); if (no) out.push(`${at}: ${no} in “${short(x)}”`); } }
    else if (Array.isArray(x)) x.forEach((y) => { walk(at, y, key); });
    else if (x && typeof x === 'object') { const id = 'id' in x && typeof x.id === 'string' && x.id.includes(':') ? x.id : at; for (const [k, v] of Object.entries(x)) if (!(k === 'kind' && !/\s/.test(String(v))) && !(k === 'who' && typeof v === 'string' && !/\s/.test(v)) && k !== 'opens' && k !== 'lands') walk(id, v, k); }
  };
  for (const s of spots) walk(s.id, s);
  walk('houses', [tasks, defs, rooms, LIVING.events]);
  for (const r of LIVING.rumours) walk(r.of, r);
  const by = byLand([...new Set(out)]);
  it('was read', () => { expect(seen).toBeGreaterThan(20_000); });
  it.each(GROUPS)('%s', (land) => { expect(by.get(land)).toEqual([]); });
});

describe('what is told of everything that is given', () => {
  it('names a skill, a Dao, an art and a thing by its name', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    setClock();
    const all: Gain[] = [];
    const find = (x: unknown): void => { if (Array.isArray(x)) x.forEach(find); else if (x && typeof x === 'object') { for (const [k, v] of Object.entries(x)) { if (k === 'gives' || k === 'gain') for (const g of Array.isArray(v) ? v.flat() : [v]) if (g && typeof g === 'object') all.push(('gain' in g ? g.gain : g) as Gain); if (k === 'givesBy') all.push(...Object.values(v as Record<string, Gain>)); find(v); } } };
    find([tasks, defs, rooms]);
    const kinds = [...new Map(all.filter((g) => fairGain(g)).map((g) => [JSON.stringify(g), g])).values()];
    expect(kinds.length).toBeGreaterThan(80);
    const out: string[] = [];
    for (const change of [false, true]) {
      open('redDust', [], change ? 9 : 0, (s) => { if (change) s.tutorial.announced = UNLOCKS.map((u) => u.key); });
      const g = Game.fromState(state(), 'checks', Date.now());
      try { kinds.forEach((k, i) => { for (const said of g.gainAt(`redDust:yard.n${i}`, k)) { const no = wrong(said); if (no) out.push(`${JSON.stringify(k)}: ${no} in “${short(said)}”`); } }); } finally { g.dispose(); }
    }
    vi.useRealTimers();
    expect([...new Set(out)]).toEqual([]);
  });
});

describe('every page as the engine puts it together', () => {
  let undo = () => {};
  beforeAll(() => {
    undo = addDefs(defs);
    const had = new Map(SPOT_BY_ID), did = new Map(TASK_BY_ID);
    for (const x of spots) SPOT_BY_ID.set(x.id, x);
    for (const t of tasks) TASK_BY_ID.set(t.id, t);
    return () => { undo(); SPOT_BY_ID.clear(); for (const [k, v] of had) SPOT_BY_ID.set(k, v); TASK_BY_ID.clear(); for (const [k, v] of did) TASK_BY_ID.set(k, v); };
  });
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
  afterEach(() => { vi.useRealTimers(); });

  /** `town`: the market, the kitchen, the feasts and the other pages of a town's own, which open here as they do there. Their dates are those of the player's own wall, and their lengths have tests of their own (doors.test.ts, doorFeast.test.ts). */
  const read = (at: string, c: Came, out: Set<string>, town = false): void => {
    const say = (t: string, what: string) => { const no = wrong(t); if (no && !(town && no.startsWith('names'))) out.add(`${at}: ${what} ${no} in “${short(t)}”`); };
    say(c.toast, 'what is told'); say(c.says, 'what is said');
    if (c.toast.length > TOAST) out.add(`${at}: tells ${c.toast.length} letters at once, and ${TOAST} fit`);
    const p: Page | null = c.page;
    if (!p) return;
    for (const t of [p.title, p.sub, ...p.text, ...p.notes]) say(t, 'a page');
    const long = p.text.join('').length;
    if (long > PAGE && !town) out.add(`${at}: a page of ${long} letters, and ${PAGE} fit: “${short(p.text.join(''))}”`);
    for (const b of p.buttons) { say(b.label, 'a button'); say(b.under, 'under a button'); if (b.label.length > LABEL && !town && !/give:/.test(b.id)) out.add(`${at}: a button of ${b.label.length} letters, and ${LABEL} fit: “${b.label}”`); }
  };
  /** Somebody new who has nothing, and somebody who has everything: each opens every page and presses each of its buttons once. */
  it.each(LANDS)('%s', (land) => {
    const out = new Set<string>();
    let pages = 0;
    for (const rich of [false, true]) {
      open(land, [], Math.min(9, REGION_MAP_BY_ID[land].realmReq + (rich ? 3 : 0)), (s) => {
        s.time.worldSec = WALK_DAY_SEC * 100;
        if (!rich) return;
        s.spiritStones = 1e7; s.tutorial.announced = UNLOCKS.map((u) => u.key);
        for (const c of ['clay', 'glass', 'dye', 'brewing', 'tea', 'bees', 'weaving', 'stone', 'cane']) s.known.steps[`craft.${c}`] = 1;
        s.kept.world.topics = defs.topics.map((t) => t.id);
        for (const x of spots) for (const p of x.people) s.known.people[`${x.id}.${p.id}`] = { met: 9, day: 1 };
        for (const t of tasks) if (!t.again && t.id.length % 2) s.known.steps[t.id] = t.parts.length;
      });
      const g = Game.fromState(state(), 'checks', Date.now());
      try {
        for (const x of spots) if (landOf(x) === land) for (const it of [...x.people, ...x.things]) {
          const hours = 'hours' in it && it.hours ? [it.hours[0]] : [12];
          for (const h of hours) {
            const id = `${x.id}.${it.id}@${h}`, home = spotHome(g, id);
            read(`${x.id}.${it.id}`, home, out);
            for (const b of home.page?.buttons ?? []) { pages++; read(`${x.id}.${it.id} > ${b.id}`, spotPress(g, id, b.id), out, b.id.startsWith('serve:')); }
          }
        }
      } finally { g.dispose(); }
    }
    expect(pages).toBeGreaterThan(100);
    expect([...out]).toEqual([]);
  }, 60_000);
});
