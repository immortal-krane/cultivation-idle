import { MONSTERS, REGIONS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { neighboursOf, REGION_MAP_BY_ID } from '../../data/map';
import { SETTLEMENT_BY_ID, SETTLEMENT_BY_REGION } from '../../data/settlements';
import {
  isTerror,
  TERROR_BOUNTY_KILLS,
  TERROR_BY_REGION,
  TERROR_LAIR,
  TERROR_MIN_HP,
  TERROR_STUDIED,
  TERROR_STUDIED_HP,
  TERROR_TRAIL,
  terrorId,
  type TerrorDef,
} from '../../data/terrors';
import { DAY_REAL_SEC } from '../../data/time';
import {
  BLOOM_MULT,
  BOARD_SIZE,
  BOARD_WEEK_DAYS,
  CACHE_KILLS,
  CULL_PAY_PER_KILL,
  CULL_QTY,
  DELIVER_PAY_MULT,
  DELIVER_QTY,
  GRUDGE_PAY_KILLS,
  REQUEST_WORDS,
  REQUESTERS,
  REQUESTS_HELD,
  RUMOUR_DAYS,
  RUMOUR_TRUE,
  RUMOUR_TRUE_PER_LUCK,
  RUMOUR_WORDS,
  RUMOURS_HELD,
  SIGHTING_TRACKS,
  type RequestKind,
  type RumourKind,
} from '../../data/wilds';
import { HABITS } from '../../data/bossHabits';
import { amount } from '../numText';
import { chance, nextFloat, randInt, type RngState } from '../rng';
import { addStat, earnStones, freshWilds, type GameContext, type GameState, type HeldRequest, type Rumour, type WildsState } from '../state';
import { playerStats } from '../stats';
import { fightHabit, newCombatState, rollLoot } from './combat';
import { addItem, itemCount, removeItem } from './inventory';
import { effectiveLuck } from './luck';
import { stonesPerKill } from './map';
import { currentRegionId, isTravelling, regionName } from './place';
import { realmFightBlocker } from './secretRealm';

/**
 * A world that moves (roadmap stage 57, Release 2; docs/STAGE-57-WORLD-PLAN.md): a named terror in
 * each land, rumours heard in the teahouse, and a request board in every town. All of it this life's.
 */

export function wilds(state: GameState): WildsState {
  state.wilds ??= freshWilds();
  return state.wilds;
}

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/**
 * What a kill in a land pays, on average, among its beasts (not its lords). Rumours and requests are
 * paid in the land's own money, so a request near home pays what home pays, whatever your realm.
 */
export function landKillWorth(regionId: string): number {
  const beasts = (REGIONS.find((r) => r.id === regionId)?.monsters ?? []).map((id) => MONSTERS[id]).filter((m) => m && !m.boss);
  if (!beasts.length) return stonesPerKill(REGION_MAP_BY_ID[regionId]?.realmReq ?? 0);
  return beasts.reduce((sum, m) => sum + (m.spiritStones[0] + m.spiritStones[1]) / 2, 0) / beasts.length;
}

/** The kills of a monster you have made, idle or by hand (as the companions' asks count them). */
export function killsOf(state: GameState, monsterId: string): number {
  return (state.stats[`kill_${monsterId}`] ?? 0) + (state.stats[`hunted_${monsterId}`] ?? 0);
}

// ── Terrors ──────────────────────────────────────────────

export type TerrorStage = 'rumoured' | 'trail' | 'lair' | 'studied' | 'slain';

export interface TerrorView {
  def: TerrorDef;
  monsterId: string;
  tracks: number;
  stage: TerrorStage;
}

export function terrorOf(state: GameState, regionId: string): TerrorView | null {
  const def = TERROR_BY_REGION[regionId];
  if (!def || !MONSTERS[terrorId(regionId)]) return null;
  const t = wilds(state).terrors[regionId] ?? { tracks: 0 };
  const stage: TerrorStage = t.slain ? 'slain' : t.tracks >= TERROR_STUDIED ? 'studied' : t.tracks >= TERROR_LAIR ? 'lair' : t.tracks >= TERROR_TRAIL ? 'trail' : 'rumoured';
  return { def, monsterId: terrorId(regionId), tracks: t.tracks, stage };
}

/** Its habit and what answers it, once its trail is found. */
export function terrorHabitLine(state: GameState, regionId: string): string | null {
  const t = terrorOf(state, regionId);
  if (!t || t.stage === 'rumoured') return null;
  const habit = fightHabit(MONSTERS[t.monsterId]);
  return habit ? `${HABITS[habit].name}: ${HABITS[habit].line} Answered by: ${HABITS[habit].answer}` : 'It has no habit to answer: it is only very strong.';
}

/** Whether its land is quieter for its death (systems/map.ts reads this for ambushes). */
export function terrorSlain(state: GameState, regionId: string): boolean {
  return !!state.wilds?.terrors[regionId]?.slain;
}

function addTracks(g: GameContext, regionId: string, n: number): void {
  const t = terrorOf(g.state, regionId);
  if (!t || t.stage === 'slain' || t.stage === 'studied') return;
  const before = t.tracks;
  const after = Math.min(TERROR_STUDIED, before + n);
  wilds(g.state).terrors[regionId] = { tracks: after };
  const name = t.def.name;
  if (before < TERROR_TRAIL && after >= TERROR_TRAIL) g.log(`👣 You find the trail of ${name} in ${regionName(regionId)}. You learn its habit; the World page has it.`, 'info');
  if (before < TERROR_LAIR && after >= TERROR_LAIR) g.log(`👣 The trail ends at ${t.def.lair}: the lair of ${name}. Go in from the World page when you are ready, or keep hunting here to learn where it is weak.`, 'warning');
  if (before < TERROR_STUDIED && after >= TERROR_STUDIED) g.log(`👣 You have watched ${name} long enough to know where it is weak. It will meet you with a fifth less vitality.`, 'success');
}

/** A kill in a land: one track toward its terror (systems/combat.ts and systems/hunt.ts call this). */
export function wildsKill(g: GameContext, regionId: string, monsterId: string): void {
  if (isTerror(monsterId)) return;
  addTracks(g, regionId, 1);
}

export function terrorBlocker(g: GameContext, regionId: string): string | null {
  const s = g.state;
  const t = terrorOf(s, regionId);
  if (!t) return 'No terror haunts this land.';
  if (t.stage === 'slain') return 'It is dead.';
  if (t.stage === 'rumoured' || t.stage === 'trail') return `Its lair is not found yet: ${Math.max(0, TERROR_LAIR - t.tracks)} more kills here.`;
  if (isTravelling(s) || currentRegionId(s) !== regionId) return `Go to ${regionName(regionId)} first.`;
  if (s.action?.type === 'invasion' || s.action?.type === 'dungeon') return 'Finish the fight you are in first.';
  const inRealm = realmFightBlocker(s);
  if (inRealm) return inRealm;
  if (s.player.hp < playerStats(s, g.mods()).maxHp * TERROR_MIN_HP) return 'Recover at least half your vitality before you go into its lair.';
  return null;
}

/** Into its lair. Fought as any foe is, on the Combat page, once. */
export function fightTerror(g: GameContext, regionId: string): boolean {
  const s = g.state;
  if (terrorBlocker(g, regionId)) return false;
  const t = terrorOf(s, regionId)!;
  s.action = { type: 'combat', regionId, monsterId: t.monsterId };
  s.combat = newCombatState(t.monsterId);
  if (t.stage === 'studied') s.combat.enemyHp = Math.round(s.combat.enemyHp * TERROR_STUDIED_HP);
  g.log(`👣 You go into ${t.def.lair} to meet ${t.def.name}.`, 'warning');
  g.invalidate();
  return true;
}

/** It is down (systems/combat.ts, after its spoils): the town's bounty, its spoils again, and the land quieter. */
export function onTerrorSlain(g: GameContext, monsterId: string): void {
  const s = g.state;
  const regionId = monsterId.slice('terror_'.length);
  const t = terrorOf(s, regionId);
  if (!t) return;
  wilds(s).terrors[regionId] = { tracks: t.tracks, slain: true };
  const m = MONSTERS[monsterId];
  rollLoot(g, m.loot, m.name);
  const bounty = Math.round(stonesPerKill(m.realm) * TERROR_BOUNTY_KILLS);
  earnStones(s, bounty, 'Requests and bounties');
  addStat(s, 'terrorsSlain');
  const town = SETTLEMENT_BY_REGION[regionId];
  g.log(
    `👣 ${t.def.name} is dead. ${town ? `${town.name} pays its bounty` : 'The land’s people scrape together a bounty'}, ${amount(bounty)} spirit stones, and the roads into ${regionName(regionId)} are quieter for the rest of this life.`,
    'success',
  );
  s.action = { type: 'meditate' };
  s.combat = null;
  g.invalidate();
}

// ── Rumours ──────────────────────────────────────────────

/** Lands a rumour can be about from a town: a road or two away, survivable, and not the town's own. */
function rumourLands(state: GameState, regionId: string): string[] {
  const near = new Set<string>();
  for (const a of neighboursOf(regionId)) {
    near.add(a);
    for (const b of neighboursOf(a)) near.add(b);
  }
  near.delete(regionId);
  return [...near].filter((id) => {
    const r = REGION_MAP_BY_ID[id];
    return r && r.realmReq <= state.player.realm;
  });
}

export function rumoursHeld(state: GameState): Rumour[] {
  return wilds(state).rumours;
}

export function listenBlocker(state: GameState): string | null {
  const town = SETTLEMENT_BY_REGION[currentRegionId(state)];
  if (!town || isTravelling(state)) return 'There is no teahouse here.';
  if (wilds(state).heard[town.id] === today(state)) return 'You have heard all the talk there is today. Come back tomorrow.';
  if (wilds(state).rumours.length >= RUMOURS_HELD) return `You carry ${RUMOURS_HELD} rumours already. Go and see one for yourself, or let one go.`;
  if (!rumourLands(state, town.regionId).length) return 'Nobody here talks of anywhere you could reach.';
  return null;
}

/** Sit and listen: one rumour a day in each town. */
export function listenInTeahouse(g: GameContext): Rumour | null {
  const s = g.state;
  if (listenBlocker(s)) return null;
  const w = wilds(s);
  const town = SETTLEMENT_BY_REGION[currentRegionId(s)]!;
  w.heard[town.id] = today(s);
  const lands = rumourLands(s, town.regionId);
  const regionId = lands[randInt(s.rng, 0, lands.length - 1)];
  const terror = terrorOf(s, regionId);
  const kinds: RumourKind[] = ['cache', 'bloom'];
  if (terror && terror.stage !== 'slain' && terror.stage !== 'studied') kinds.push('terror');
  if (!(REGION_MAP_BY_ID[regionId]?.natives.length)) kinds.splice(kinds.indexOf('bloom'), 1);
  const kind = kinds[randInt(s.rng, 0, kinds.length - 1)];
  const luck = effectiveLuck(s, g.mods());
  const truth = chance(s.rng, Math.max(0.3, Math.min(0.9, RUMOUR_TRUE + (luck - 50) * RUMOUR_TRUE_PER_LUCK)));
  const r: Rumour = { id: w.nextRumour++, kind, regionId, truth, day: today(s) };
  w.rumours.push(r);
  g.log(`🍵 ${rumourText(r)}`, 'info');
  g.invalidate();
  return r;
}

function fillRumour(text: string, r: Rumour, gain = ''): string {
  return text
    .replace(/\{region\}/g, regionName(r.regionId))
    .replace(/\{terror\}/g, TERROR_BY_REGION[r.regionId]?.name ?? 'something')
    .replace(/\{gain\}/g, gain);
}

export function rumourText(r: Rumour): string {
  return fillRumour(RUMOUR_WORDS[r.kind].heard, r);
}

export function rumourDaysLeft(state: GameState, r: Rumour): number {
  return Math.max(0, r.day + RUMOUR_DAYS - today(state));
}

export function dropRumour(g: GameContext, id: number): void {
  const w = wilds(g.state);
  w.rumours = w.rumours.filter((r) => r.id !== id);
  g.invalidate();
}

/** Arrive in a land: every rumour about it is found true or not (systems/map.ts, on arrival). */
export function checkRumours(g: GameContext, regionId: string): void {
  const s = g.state;
  const w = wilds(s);
  const here = w.rumours.filter((r) => r.regionId === regionId);
  if (!here.length) return;
  w.rumours = w.rumours.filter((r) => r.regionId !== regionId);
  for (const r of here) {
    const words = RUMOUR_WORDS[r.kind];
    if (!r.truth) {
      g.log(`${words.icon} ${fillRumour(words.nothing, r)}`, 'info');
      continue;
    }
    let gain = '';
    if (r.kind === 'cache') {
      const purse = Math.round(landKillWorth(regionId) * CACHE_KILLS);
      earnStones(s, purse, 'Requests and bounties');
      gain = `${amount(purse)} spirit stones`;
    } else if (r.kind === 'bloom') {
      const got = (REGION_MAP_BY_ID[regionId]?.natives ?? []).map((n) => {
        const qty = n.qty * BLOOM_MULT;
        addItem(s, n.itemId, qty);
        return `${qty} ${ITEMS[n.itemId]?.name ?? n.itemId}`;
      });
      gain = got.join(', ');
    } else {
      addTracks(g, regionId, SIGHTING_TRACKS);
      gain = `${SIGHTING_TRACKS} tracks closer to its lair`;
    }
    addStat(s, 'rumoursTrue');
    g.log(`${words.icon} ${fillRumour(words.found, r, gain)}`, 'success');
  }
  g.invalidate();
}

// ── The request board ────────────────────────────────────

/** The board's week, counted from the world's first day. */
export function boardWeek(state: GameState): number {
  return Math.floor(today(state) / BOARD_WEEK_DAYS);
}

/** Days until the boards are written afresh. */
export function boardDaysLeft(state: GameState): number {
  return BOARD_WEEK_DAYS - (today(state) % BOARD_WEEK_DAYS);
}

/** A small seeded generator for one board's week: the same board for the same week and town. */
function boardRng(seed: number, townId: string, week: number): RngState {
  let h = (seed ^ Math.imul(week + 1, 2654435761)) >>> 0;
  for (let i = 0; i < townId.length; i++) h = Math.imul(h ^ townId.charCodeAt(i), 16777619) >>> 0;
  return { seed: h | 0 };
}

function pick<T>(rng: RngState, list: readonly T[]): T {
  return list[Math.floor(nextFloat(rng) * list.length)];
}

function between(rng: RngState, [lo, hi]: [number, number]): number {
  return lo + Math.floor(nextFloat(rng) * (hi - lo + 1));
}

export interface BoardRequest extends HeldRequest {
  requester: string;
}

/** Where a town's board looks for work: its own land and the lands a road away you could survive. */
function boardLands(state: GameState, regionId: string): string[] {
  return [regionId, ...neighboursOf(regionId)].filter((id) => {
    const r = REGION_MAP_BY_ID[id];
    return r && r.realmReq <= state.player.realm && REGIONS.some((x) => x.id === id);
  });
}

/** This week's board in a town: a delivery, a cull and a grudge, less any you took or finished. */
export function boardFor(state: GameState, townId: string): BoardRequest[] {
  const town = SETTLEMENT_BY_ID[townId];
  if (!town) return [];
  const week = boardWeek(state);
  // The save's first moment, not the running seed, which moves with every roll.
  const rng = boardRng(Math.floor(state.createdAt / 1000), townId, week);
  const lands = boardLands(state, town.regionId);
  if (!lands.length) return [];
  const out: BoardRequest[] = [];
  const kinds: RequestKind[] = ['deliver', 'cull', 'grudge'];
  for (let i = 0; i < BOARD_SIZE; i++) {
    const kind = kinds[i % kinds.length];
    const id = `${townId}:${week}:${i}`;
    const requester = pick(rng, REQUESTERS[kind]);
    const regionId = pick(rng, lands);
    const region = REGIONS.find((r) => r.id === regionId)!;
    const where = regionName(regionId);
    let req: BoardRequest | null = null;
    if (kind === 'deliver') {
      const natives = REGION_MAP_BY_ID[regionId].natives.filter((n) => ITEMS[n.itemId]);
      if (natives.length) {
        const n = pick(rng, natives);
        const qty = between(rng, DELIVER_QTY);
        const pay = Math.round(Math.max(ITEMS[n.itemId].sellPrice * qty * DELIVER_PAY_MULT, landKillWorth(regionId) * qty));
        req = { id, kind, townId, regionId, target: n.itemId, qty, since: 0, pay, requester, text: `${requester} wants ${qty} ${ITEMS[n.itemId].name} from ${where}, brought here to ${town.name}.` };
      }
    } else if (kind === 'cull') {
      const beasts = region.monsters.filter((m) => MONSTERS[m] && !MONSTERS[m].boss);
      if (beasts.length) {
        const m = MONSTERS[pick(rng, beasts)];
        const qty = between(rng, CULL_QTY);
        const pay = Math.round(((m.spiritStones[0] + m.spiritStones[1]) / 2) * qty * CULL_PAY_PER_KILL);
        req = { id, kind, townId, regionId, target: m.id, qty, since: 0, pay, requester, text: `${requester} wants the ${m.name} thinned in ${where}: ${qty} put down.` };
      }
    } else {
      const lords = region.monsters.filter((m) => MONSTERS[m]?.boss);
      if (lords.length) {
        const m = MONSTERS[pick(rng, lords)];
        const pay = Math.round(landKillWorth(regionId) * GRUDGE_PAY_KILLS);
        req = { id, kind, townId, regionId, target: m.id, qty: 1, since: 0, pay, requester, text: `${requester} has a grudge against ${m.name}, in ${where}, and wants it dead.` };
      }
    }
    if (req && !wilds(state).boardDone.includes(id)) out.push(req);
  }
  return out;
}

export function requestsHeld(state: GameState): HeldRequest[] {
  return wilds(state).requests;
}

export function takeBlocker(state: GameState, req: HeldRequest): string | null {
  if (wilds(state).requests.length >= REQUESTS_HELD) return `You carry ${REQUESTS_HELD} requests already.`;
  if (currentRegionId(state) !== SETTLEMENT_BY_ID[req.townId]?.regionId || isTravelling(state)) return 'Take it from the board where it hangs.';
  return null;
}

export function takeRequest(g: GameContext, townId: string, id: string): boolean {
  const s = g.state;
  const req = boardFor(s, townId).find((r) => r.id === id);
  if (!req || takeBlocker(s, req)) return false;
  const w = wilds(s);
  const { requester: _who, ...held } = req;
  w.requests.push({ ...held, since: req.kind === 'deliver' ? 0 : killsOf(s, req.target) });
  w.boardDone.push(id);
  // Only this and last week's ids can still be on a board.
  const week = boardWeek(s);
  w.boardDone = w.boardDone.filter((x) => Number(x.split(':')[1]) >= week - 1);
  g.log(`${REQUEST_WORDS[req.kind].icon} You take a request from the board: ${req.text}`, 'info');
  g.invalidate();
  return true;
}

export function dropRequest(g: GameContext, id: string): void {
  const w = wilds(g.state);
  w.requests = w.requests.filter((r) => r.id !== id);
  g.invalidate();
}

/** How far along a held request is, out of its quantity. */
export function requestProgress(state: GameState, r: HeldRequest): number {
  if (r.kind === 'deliver') return Math.min(r.qty, itemCount(state, r.target));
  return Math.min(r.qty, Math.max(0, killsOf(state, r.target) - r.since));
}

export function deliverBlocker(state: GameState, r: HeldRequest): string | null {
  if (r.kind !== 'deliver') return null;
  const town = SETTLEMENT_BY_ID[r.townId];
  if (currentRegionId(state) !== town?.regionId || isTravelling(state)) return `Bring it to ${town?.name ?? 'the town'}.`;
  if (itemCount(state, r.target) < r.qty) return `You hold ${itemCount(state, r.target)} of ${r.qty}.`;
  return null;
}

function pay(g: GameContext, r: HeldRequest): void {
  const w = wilds(g.state);
  w.requests = w.requests.filter((x) => x.id !== r.id);
  earnStones(g.state, r.pay, 'Requests and bounties');
  addStat(g.state, 'requestsDone');
  g.log(`${REQUEST_WORDS[r.kind].icon} Request done: ${r.text} You are paid ${amount(r.pay)} spirit stones.`, 'success');
  g.invalidate();
}

export function deliverRequest(g: GameContext, id: string): boolean {
  const r = wilds(g.state).requests.find((x) => x.id === id);
  if (!r || r.kind !== 'deliver' || deliverBlocker(g.state, r)) return false;
  removeItem(g.state, r.target, r.qty);
  pay(g, r);
  return true;
}

/** Every tick: a cull or grudge met is paid wherever you are, and stale rumours fade. */
export function tickWilds(g: GameContext): void {
  const s = g.state;
  const w = s.wilds;
  if (!w) return;
  for (const r of [...w.requests]) if (r.kind !== 'deliver' && requestProgress(s, r) >= r.qty) pay(g, r);
  if (w.rumours.some((r) => rumourDaysLeft(s, r) <= 0)) w.rumours = w.rumours.filter((r) => rumourDaysLeft(s, r) > 0);
}
