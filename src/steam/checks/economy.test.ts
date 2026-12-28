// What the whole world gives, played to its limits with what is really written: a day's jobs, everything that can be tried again and
// again over many days and in a next life, a purse and a ring that are empty, and whether any round of buying, ordering, making and
// selling makes stones out of nothing. One file of the engine by itself is tested beside it (engine/systems/world/).
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CROPS } from '../../data/farming';
import { MONSTERS, REGIONS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { marketStock, SETTLEMENTS } from '../../data/settlements';
import { isDeed, KARMA_GAIN_EVER, PIECE_BY_ID, PIECES } from '../../data/steamCrafts';
import { EYE_AT, LOTS_A_DAY, SPARS_A_DAY } from '../../data/steamWorks';
import { WALK_DAY_SEC } from '../../data/time';
import { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { knownAfterRebirth } from '../../engine/systems/known';
import type { Gain } from '../../engine/systems/knownGain';
import { orderPay } from '../../engine/systems/orders';
import { makePiece, pieceWhy } from '../../engine/systems/steamCraft';
import { careFor } from '../../engine/systems/world/beastCare';
import { orderedWhy, placeOrder, priceOf } from '../../engine/systems/world/commission';
import { decide, enterContest } from '../../engine/systems/world/contest';
import { ranCourse } from '../../engine/systems/world/course';
import { lotNow, tellLot } from '../../engine/systems/world/eye';
import { sitDown, understand as understood } from '../../engine/systems/world/ground';
import { sparBout } from '../../engine/systems/world/ladder';
import { sowPlot, sowWhy } from '../../engine/systems/world/plot';
import { herbsWhy, soakWithHerbs } from '../../engine/systems/world/pool';
import { ride, rideWhy } from '../../engine/systems/world/ride';
import { copy, copyWhy, mend, mendWhy, study, understand } from '../../engine/systems/world/shelf';
import { worldAfterRebirth } from '../../engine/systems/world/state';
import { hireRoom, hireWhy } from '../../engine/systems/world/stay';
import { supplyHouse, supplyWhy } from '../../engine/systems/world/supply';
import { landKillWorth } from '../../engine/systems/wilds';
import { open, setClock, state } from '../tasks/playing';
import { byLand, defs, GROUPS, landIn, LANDS, tasks } from './world';

let g: Game;
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
afterEach(() => { g?.dispose(); vi.useRealTimers(); });
const start = (change: (s: GameState) => void = () => {}): void => { open('redDust', [], 9, change); g = Game.fromState(state(), 'checks', Date.now()); };
const nextDay = (): void => { g.state.time.worldSec += WALK_DAY_SEC; vi.setSystemTime(Date.now() + 86_400_000); };
/** What somebody has that must not grow out of nothing. */
const riches = () => { const s = g.state; return { stones: s.spiritStones, bank: { ...s.bank }, karma: s.player.karma, insight: JSON.stringify(s.daos), arts: [...s.player.learnedTechniques], realm: [s.player.realm, s.player.stage] }; };

describe('a day’s jobs', () => {
  it.each(LANDS)('of %s, all of them together, pay less than a short hunt there', (land) => {
    const day = tasks.filter((t) => t.land === land && t.pay && t.again).reduce((n, t) => n + ('stones' in t.pay! ? t.pay.stones : (ITEMS[t.pay!.itemId]?.sellPrice ?? 0)), 0);
    expect(day / landKillWorth(land)).toBeLessThan(25);
  });
  // The fights a minute of the balance report are those of somebody just strong enough for the land. Whoever is stronger hunts faster, and
  // the jobs pay them the same: so what holds for the newcomer holds for everybody after.
  it.each(LANDS)('of %s, all of them, pay less than four minutes of an hour’s hunting by a newcomer there', (land) => {
    const rates: number[] = [];
    for (const m of readFileSync('docs/BALANCE_REPORT.md', 'utf8').matchAll(/^\| ([^|]+) \| ([^|]+) \| [^|]+ \| ([\d.]+) \|/gm)) {
      const who = Object.values(MONSTERS).find((x) => x.name === m[2]);
      if (who && !who.boss && REGIONS.find((x) => x.name === m[1])?.id === land) rates.push(+m[3]);
    }
    expect(rates.length, 'the report knows its hunts').toBeGreaterThan(0);
    const hour = 60 * landKillWorth(land) * (rates.reduce((a, b) => a + b, 0) / rates.length);
    const day = tasks.filter((t) => t.land === land && t.pay && t.again).reduce((n, t) => n + ('stones' in t.pay! ? t.pay.stones : (ITEMS[t.pay!.itemId]?.sellPrice ?? 0)), 0);
    expect(day / hour).toBeLessThan(4 / 60);
  });
  it('and a delivery pays for its goods, half as much again and three kills, and no more', () => {
    for (const d of defs.supplies) for (const land of d.place ? [landIn(d.place)] : LANDS) for (const w of d.wants) {
      const goods = w.goods.reduce((n, [id, qty]) => n + ITEMS[id].sellPrice * qty, 0), paid = orderPay({ id: 'supply', land, wants: w.goods.map(([itemId, qty]) => ({ itemId, qty })) });
      expect(paid, `${d.id} in ${land}`).toBeGreaterThan(0);
      expect(paid, `${d.id} in ${land}`).toBeLessThanOrEqual(Math.ceil(goods * 1.5 + landKillWorth(land) * 3));
    }
  });
});

describe('everything that can be done again', () => {
  /** One day of all of it, each to its limit and once past it. */
  function day(): void {
    for (const d of defs.eyes) for (let i = 0; i <= LOTS_A_DAY; i++) { const lot = lotNow(g.state, d.id, d); if (lot) tellLot(g, d.id, d, lot.id, lot.right); else expect(i, d.id).toBe(LOTS_A_DAY); }
    for (const d of defs.ladders) for (let i = 0; i <= SPARS_A_DAY; i++) {
      const at = Math.min(d.rungs.length - 1, g.state.kept.world.rungs[d.id]?.rung ?? 0), had = g.state.kept.world.rungs[d.id];
      const bout = sparBout(g, d.id, d, at, d.rungs[at].right, had ? had.won + had.lost : 0);
      expect(!!bout, d.id).toBe(i < SPARS_A_DAY);
    }
    for (const d of defs.beasts) { for (const act of ['feed', 'groom', 'sit'] as const) for (let i = 0; i < 2; i++) careFor(g, d.id, d, act, d.likes ?? d.eats[0]); }
    for (const d of defs.contests) if (enterContest(g, d.id, true)) { d.turns.forEach((t, i) => decide(g, d.id, d, true, i, [...t.options].sort((a, b) => b.by - a.by)[0].id, { rungs: 1 })); expect(enterContest(g, d.id, true)).toBe(false); }
    for (const t of tasks) if (t.course) for (let i = 0; i < 2; i++) ranCourse(g, t.id, t.course, t.course.by === 'time' ? 0.5 : 60);
    for (const d of defs.grounds) if (sitDown(g, d.id, d, true)) { g.state.time.worldSec += 1; for (let i = 0; i < 2; i++) { g.state.kept.world.grounds[d.id].since = Math.min(g.state.kept.world.grounds[d.id].since, 1); understood(g, d.id, d, true); } break; }
  }
  const all: Gain[] = [...defs.eyes.flatMap((d) => d.gives ?? []), ...defs.ladders.flatMap((d) => d.rungs.map((r) => r.gives)), ...defs.beasts.flatMap((d) => (d.gives ?? []).map((x) => x.gain)), ...defs.contests.map((d) => d.gives), ...tasks.flatMap((t) => t.course?.tiers.map((x) => x.gives) ?? []), ...defs.writings.map((d) => d.study?.gives)].filter((x): x is Gain => !!x);

  it('gives what it has to give once, however many days it is done, and nothing more in the next life', () => {
    start((s) => { s.spiritStones = 1000; for (const d of defs.beasts) for (const i of [...d.eats, ...(d.likes ? [d.likes] : [])]) s.bank[i] = 900; s.time.worldSec = WALK_DAY_SEC * 100; });
    const was = riches();
    for (let i = 0; i < 40; i++) { day(); nextDay(); }
    for (const w of defs.writings) { g.state.kept.world.shelf.mended.push(w.id); if (!w.study || study(g, w)) continue; g.state.time.worldSec += w.study.hours * 3600; understand(g, w); expect(understand(g, w), w.id).toBeNull(); }
    const is = riches();
    // No stones, no realm, and karma by no more than all deeds together may ever move.
    expect([is.stones, is.realm]).toEqual([was.stones, was.realm]);
    expect(Math.abs(is.karma - was.karma)).toBeLessThanOrEqual(KARMA_GAIN_EVER);
    // Of things, what the writers name, once for each time they name it.
    const named = new Map<string, number>();
    for (const x of all) if (x.item) named.set(x.item, (named.get(x.item) ?? 0) + 1);
    const got = Object.entries(is.bank).filter(([id, n]) => n > (was.bank[id] ?? 0)).map(([id, n]) => [id, n - (was.bank[id] ?? 0)] as const);
    expect(got.filter(([id, n]) => n > (named.get(id) ?? 0))).toEqual([]);
    expect(g.state.kept.world.eyes[defs.eyes[0].id].right).toBeGreaterThanOrEqual(EYE_AT[2]);
    // Another round of days, and then another life, give no insight, art, karma or thing again.
    const fixed = () => { const { insight, arts, karma } = riches(); return { insight, arts, karma }; };
    for (const d of defs.grounds) g.state.kept.world.grounds[d.id] = { depth: d.depths.length, since: 0 };
    const before = fixed();
    for (let i = 0; i < 3; i++) { day(); nextDay(); }
    expect(fixed()).toEqual(before);
    g.state.known = knownAfterRebirth(g.state);
    g.state.kept.world = worldAfterRebirth(g.state.kept.world);
    for (let i = 0; i < 12; i++) { day(); nextDay(); }
    expect(fixed()).toEqual(before);
  }, 120_000);
});

describe('with an empty purse and an empty ring', () => {
  it('everything that costs something says why not, and takes and begins nothing', () => {
    start((s) => { s.spiritStones = 0; s.bank = {}; s.time.worldSec = WALK_DAY_SEC * 100; for (const c of Object.values(PIECE_BY_ID)) if (c.craft) s.known.steps[`craft.${c.craft}`] = 1; s.tutorial.announced = [...s.tutorial.announced, 'skill:farming'] as never; });
    const was = JSON.stringify([g.state.spiritStones, g.state.bank, g.state.kept, g.state.known, g.state.wilds]);
    const said: [string, string | null][] = [];
    const no = (at: string, why: string | null, done: unknown) => { said.push([at, why]); expect(done === false || done === null || (Array.isArray(done) && !done.length) || (typeof done === 'string' && !!done), `${at} was done`).toBe(true); };
    for (const d of defs.makers) for (const m of d.makes) no(`${d.id} ${m.what}`, orderedWhy(g.state, d.id, m, 5), placeOrder(g, d.id, m, 5));
    for (const d of defs.supplies) { const land = d.place ? landIn(d.place) : 'redDust', wants = d.wants.map((x) => x.goods); no(d.id, supplyWhy(g.state, d.id, land, wants), supplyHouse(g, d.id, land, wants)); }
    for (const d of defs.inns) for (const r of d.rooms) no(`${d.id} ${r.id}`, hireWhy(g.state, d.id, r, true), hireRoom(g, d.id, r, true));
    for (const d of defs.rides) if (d.fare) { const at = { hour: d.hours?.[0] ?? 12, sky: d.sky?.[0] ?? 'clear' }; no(d.id, rideWhy(g.state, d, at), ride(g, d, d.stops[0].place, true, at, Math.floor(g.state.time.worldSec))); }
    for (const d of defs.pools) for (const p of d.pools) if (p.herbs) no(`${d.id} ${p.id}`, herbsWhy(g.state, p, true), soakWithHerbs(g, p, true));
    for (const w of defs.writings) { if (w.damaged) no(w.id, mendWhy(g.state, w), mend(g, w)); no(w.id, copyWhy(g.state, w), copy(g, w)); }
    for (const c of CROPS) no(c.id, sowWhy(g.state, `redDust:yard.${c.id}`, c.id), sowPlot(g, `redDust:yard.${c.id}`, c.id));
    for (const p of PIECES) if (!isDeed(p) && !p.from) no(p.id, pieceWhy(g.state, p.id), makePiece(g, p.id));
    expect(said.length).toBeGreaterThan(500);
    expect(said.filter(([, why]) => !why || !/^[A-Z“].*[.!?”]$/.test(why) || /undefined|NaN|null|[a-z]_[a-z]|\b[a-z]+[A-Z]/.test(why))).toEqual([]);
    expect(JSON.stringify([g.state.spiritStones, g.state.bank, g.state.kept, g.state.known, g.state.wilds])).toBe(was);
  }, 60_000);
});

describe('no round of buying, ordering, making and selling', () => {
  /** The least anybody can ever pay for a thing as often as they like: a market, a bench, or a maker and what he wants for it. */
  const cost = new Map<string, number>();
  for (const town of SETTLEMENTS) for (const x of marketStock(town)) cost.set(x.itemId, Math.min(x.price, cost.get(x.itemId) ?? Infinity));
  const of = (uses: [string, number][]): number => uses.reduce((n, [id, qty]) => n + (cost.get(id) ?? Infinity) * qty, 0);
  const put = (id: string, each: number): boolean => { if (!(each < (cost.get(id) ?? Infinity) - 1e-9)) return false; cost.set(id, each); return true; };
  for (let grew = true, round = 0; grew && round < 30; round++) {
    grew = false;
    for (const p of PIECES) if (p.makes && p.uses && put(p.makes[0], of(p.uses) / p.makes[1])) grew = true;
    // As if every one came out better than was asked for.
    for (const d of defs.makers) for (const m of d.makes) if (put(m.what, (priceOf(m) + of(m.uses)) / (m.n + 1))) grew = true;
  }
  const loops = byLand([
    ...defs.makers.flatMap((d) => d.makes.filter((m) => ITEMS[m.what].sellPrice > (cost.get(m.what) ?? Infinity) + 1e-9).map((m) => `${d.id}: ${m.what} sells for ${ITEMS[m.what].sellPrice} and can be had for ${cost.get(m.what)}`)),
    ...PIECES.flatMap((p) => (p.makes && ITEMS[p.makes[0]].sellPrice > (cost.get(p.makes[0]) ?? Infinity) + 1e-9 ? [`${p.id}: ${p.makes[0]} sells for ${ITEMS[p.makes[0]].sellPrice} and can be had for ${cost.get(p.makes[0])}`] : [])),
  ]);
  it('was looked at with prices for many things', () => { expect([...cost.values()].filter(Number.isFinite).length).toBeGreaterThan(60); });
  it.each(GROUPS)('makes stones from nothing in %s', (land) => { expect(loops.get(land)).toEqual([]); });
});
