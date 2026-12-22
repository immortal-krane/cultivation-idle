import { onGraveOpened } from './namedRoots';
import { MONSTERS, REGIONS } from '../../data/combat';
import {
  ARENA_FIGHT_SEC,
  ARENA_FIRST,
  ARENA_PAY_KILLS,
  ARENA_ROUNDS,
  ARENA_STEP,
  CONTESTED_AHEAD,
  CONTESTED_PRICE,
  CUTS,
  GHOST_LOTS,
  GHOST_PRICE_MULT,
  GRAVE_ITEM_SHARE,
  GRAVE_ITEMS,
  GRAVE_STONES_SHARE,
  GRAVES_KEPT,
  HIDDEN_MASTERS,
  LOOK_SENSE_EXTRA,
  MASTER_AHEAD,
  MASTER_FIGHT_SEC,
  MASTER_REFUSE_DAYS,
  MASTER_WAIT_DAYS,
  ROUGH_SIZES,
  ROUGH_STONES,
  SEAL_MAX_SHARE,
  SECT_REMEMBERED_SHARE,
  SECT_REMEMBERS_RANK,
  type CutId,
  type HiddenMasterDef,
} from '../../data/finds';
import { ITEMS } from '../../data/items';
import { mapLayerOf, REGION_MAP_BY_ID } from '../../data/map';
import { realmTitle } from '../../data/realms';
import { SENSE_PER_REALM } from '../../data/sense';
import { SECT_BY_ID } from '../../data/sects';
import { SETTLEMENT_BY_REGION } from '../../data/settlements';
import { DAY_REAL_SEC } from '../../data/time';
import { amount } from '../numText';
import { nextFloat, type RngState } from '../rng';
import { addStat, earnStones, freshFinds, freshInheritance, spendStones, type FindsState, type GameContext, type GameState, type Grave, type Inheritance } from '../state';
import { addItem } from './inventory';
import { currentRegionId, isTravelling, regionName, tradeBlocker } from './place';
import { notoriousHere } from './renown';
import { GHOST_INFAMY_OFF } from '../../data/renown';
import { fightOdds, simulateFight } from './quickFight';
import { playerDuelStats, type DuelStats } from './rivals';
import { teachHermitArt } from './roads';
import { spiritualSense } from './sense';
import { boardWeek, landKillWorth } from './wilds';
import { stonesPerKill } from './map';

/**
 * Things to find (roadmap stage 57, Release 3; docs/STAGE-57-WORLD-PLAN.md): stone gambling, hidden
 * masters, graves and the bloodline's seal, the Ghost Market and the Arena of the Drowned below, and
 * what one life hands the next.
 */

function finds(state: GameState): FindsState {
  state.finds ??= freshFinds();
  return state.finds;
}

export function inheritance(state: GameState): Inheritance {
  state.legacy.inheritance ??= freshInheritance();
  return state.legacy.inheritance;
}

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/** A seeded draw for one table on one day: the same for everyone looking, all day. */
function tableRng(state: GameState, key: string): RngState {
  let h = (Math.floor(state.createdAt / 1000) ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619) >>> 0;
  return { seed: h | 0 };
}

// ── Stone gambling ───────────────────────────────────────

export interface RoughStone {
  id: string;
  name: string;
  price: number;
  cut: CutId;
}

function rollCut(rng: RngState): CutId {
  const total = CUTS.reduce((n, c) => n + c.weight, 0);
  let r = nextFloat(rng) * total;
  for (const c of CUTS) {
    r -= c.weight;
    if (r < 0) return c.id;
  }
  return 'dull';
}

/** Today's rough stones on the market table where you stand, less those already cut. */
export function roughStones(state: GameState): RoughStone[] {
  const regionId = currentRegionId(state);
  const town = SETTLEMENT_BY_REGION[regionId];
  if (!town || isTravelling(state) || !town.venues.includes('market')) return [];
  const day = today(state);
  const rng = tableRng(state, `${town.id}:${day}`);
  const worth = landKillWorth(regionId);
  const out: RoughStone[] = [];
  for (let i = 0; i < ROUGH_STONES; i++) {
    const size = ROUGH_SIZES[Math.min(ROUGH_SIZES.length - 1, Math.floor(nextFloat(rng) * ROUGH_SIZES.length))];
    const cut = rollCut(rng);
    const id = `${town.id}:${day}:${i}`;
    if (!finds(state).cut.includes(id)) out.push({ id, name: size.name, price: Math.max(1, Math.round(worth * size.kills)), cut });
  }
  return out;
}

/** The sense that sees inside this market's stones: a realm of the land's, and a little more. */
export function lookSenseNeeded(state: GameState): number {
  const land = REGION_MAP_BY_ID[currentRegionId(state)];
  return SENSE_PER_REALM * ((land?.realmReq ?? 0) + 1) + LOOK_SENSE_EXTRA;
}

/** What your sense shows of a stone's inside, or null when it cannot see that far. */
export function lookInside(state: GameState, stone: RoughStone): string | null {
  if (spiritualSense(state) < lookSenseNeeded(state)) return null;
  return CUTS.find((c) => c.id === stone.cut)!.seen;
}

export function cutBlocker(state: GameState, stone: RoughStone): string | null {
  const shut = tradeBlocker(state, 'market');
  if (shut) return shut;
  if (state.spiritStones < stone.price) return `It costs ${amount(stone.price)} spirit stones.`;
  return null;
}

/** Buy a rough stone and have it cut on the spot. */
export function buyAndCut(g: GameContext, stoneId: string): CutId | null {
  const s = g.state;
  const stone = roughStones(s).find((x) => x.id === stoneId);
  if (!stone || cutBlocker(s, stone)) return null;
  spendStones(s, stone.price, 'Stone gambling');
  finds(s).cut.push(stone.id);
  // Only today's can still be on a table.
  const day = today(s);
  finds(s).cut = finds(s).cut.filter((id) => Number(id.split(':')[1]) >= day);
  const c = CUTS.find((x) => x.id === stone.cut)!;
  const back = Math.round(stone.price * c.mult);
  if (back > 0) earnStones(s, back, 'Stone gambling');
  addStat(s, 'stonesCut');
  g.log(`🪨 ${stone.name} under the saw: ${c.found}${back > 0 ? ` It fetches ${amount(back)} spirit stones.` : ''}`, back > stone.price ? 'loot' : 'info');
  g.invalidate();
  return c.id;
}

// ── Hidden masters ───────────────────────────────────────

export function masterHere(state: GameState, regionId = currentRegionId(state)): HiddenMasterDef | null {
  return HIDDEN_MASTERS.find((m) => m.regionId === regionId) ?? null;
}

export function masterTaught(state: GameState, regionId: string): boolean {
  return finds(state).masters.includes(regionId);
}

/** Days waited on the master where you stand, or null when you are not waiting on one. */
export function daysWaited(state: GameState): number | null {
  const w = finds(state).waiting;
  return w ? today(state) - w.sinceDay : null;
}

export function masterBlocker(state: GameState, regionId: string): string | null {
  const m = masterHere(state, regionId);
  if (!m) return 'No master sits here.';
  if (masterTaught(state, regionId)) return 'They have taught you what they will this life.';
  if (isTravelling(state) || currentRegionId(state) !== regionId) return `Go to ${regionName(regionId)} first.`;
  const until = finds(state).refused[regionId] ?? -1;
  if (until > today(state)) return `They will not see you for ${until - today(state) === 1 ? 'another day' : `${until - today(state)} more days`}.`;
  return null;
}

export function waitOnMaster(g: GameContext, regionId: string): boolean {
  const s = g.state;
  const m = masterHere(s, regionId);
  if (!m || masterBlocker(s, regionId) || finds(s).waiting?.regionId === regionId) return false;
  finds(s).waiting = { regionId, sinceDay: today(s) };
  g.log(`🧘 You sit down near ${m.name}, ${m.sits}. “${m.words}” Stay in ${regionName(regionId)} for a year and they may teach you; leave and the waiting is lost.`, 'info');
  g.invalidate();
  return true;
}

function teach(g: GameContext, m: HiddenMasterDef, how: string): void {
  const s = g.state;
  finds(s).masters.push(m.regionId);
  finds(s).waiting = null;
  const gained = teachHermitArt(g);
  addStat(s, 'mastersMet');
  g.log(`🧘 ${m.name} ${how} You learn: ${gained.join('; ')}.`, 'success');
  g.invalidate();
}

/** Challenge them: a master well past you. Win and they teach you now; lose and they send you off for a season. */
export function challengeMaster(g: GameContext, regionId: string): boolean | null {
  const s = g.state;
  const m = masterHere(s, regionId);
  if (!m || masterBlocker(s, regionId)) return null;
  const me = playerDuelStats(g);
  const them = masterFoe(me);
  const r = simulateFight(s.rng, me, s.player.hp, them, them.maxHp, MASTER_FIGHT_SEC);
  s.player.hp = Math.max(1, Math.round(r.playerHp));
  if (r.won) {
    teach(g, m, 'picks themself up, laughs, and keeps their word.');
    return true;
  }
  finds(s).refused[regionId] = today(s) + MASTER_REFUSE_DAYS;
  finds(s).waiting = null;
  g.log(`🧘 ${m.name} puts you on the ground without standing up. “Come back in a season, and come back politer.”`, 'danger');
  g.invalidate();
  return false;
}

/** Every tick: a year's waiting is rewarded, and leaving the land ends it. */
export function tickFinds(g: GameContext): void {
  const s = g.state;
  openSeal(g);
  const w = s.finds?.waiting;
  if (!w) return;
  const m = masterHere(s, w.regionId);
  if (!m) {
    s.finds.waiting = null;
    return;
  }
  if (isTravelling(s) || currentRegionId(s) !== w.regionId) {
    s.finds.waiting = null;
    g.log(`🧘 You left ${regionName(w.regionId)}, and ${m.name} is no longer waiting with you.`, 'warning');
    g.invalidate();
    return;
  }
  if (today(s) - w.sinceDay >= MASTER_WAIT_DAYS) teach(g, m, 'looks up at last, as if you had only just sat down, and begins.');
}

// ── Graves and the bloodline's seal ──────────────────────

/** What a life leaves in its grave as it ends (systems/legacy.ts, rebirthState): taken from what it held. */
export function digGrave(old: GameState, life: number, name: string, realm: number): Grave {
  const stones = Math.floor(old.spiritStones * GRAVE_STONES_SHARE);
  const stacks = Object.entries(old.bank)
    .filter(([id, qty]) => ITEMS[id] && qty > 0 && ITEMS[id].sellPrice > 0 && !ITEMS[id].equip)
    .sort((a, b) => ITEMS[b[0]].sellPrice * b[1] - ITEMS[a[0]].sellPrice * a[1])
    .slice(0, GRAVE_ITEMS)
    .map(([itemId, qty]) => ({ itemId, qty: Math.floor(qty * GRAVE_ITEM_SHARE) }))
    .filter((x) => x.qty > 0);
  return { life, name, regionId: old.map.regionId, realm, stones, items: stacks };
}

export function addGrave(inh: Inheritance, grave: Grave): Inheritance {
  return { ...inh, graves: [...inh.graves, grave].slice(-GRAVES_KEPT) };
}

export function gravesHere(state: GameState, regionId = currentRegionId(state)): Grave[] {
  return inheritance(state).graves.filter((x) => x.regionId === regionId);
}

export function graveBlocker(state: GameState, grave: Grave): string | null {
  if (isTravelling(state) || currentRegionId(state) !== grave.regionId) return `It lies in ${regionName(grave.regionId)}.`;
  if (state.player.realm < grave.realm) return `Its seal answers only ${realmTitle(grave.realm)}, the realm you reached in that life.`;
  return null;
}

export function openGrave(g: GameContext, life: number): boolean {
  const s = g.state;
  const inh = inheritance(s);
  const grave = inh.graves.find((x) => x.life === life);
  if (!grave || graveBlocker(s, grave)) return false;
  inh.graves = inh.graves.filter((x) => x !== grave);
  if (grave.stones > 0) earnStones(s, grave.stones, 'Graves and inheritances');
  for (const it of grave.items) addItem(s, it.itemId, it.qty);
  addStat(s, 'gravesOpened');
  // The Yellow Springs Root (systems/namedRoots.ts).
  onGraveOpened(g);
  const what = [grave.stones > 0 ? `${amount(grave.stones)} spirit stones` : '', ...grave.items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`)].filter(Boolean).join(', ');
  g.log(`🪦 You sweep the grave of ${grave.name} and burn incense. The seal knows you, and opens: ${what || 'nothing but a letter in your own hand'}.`, 'success');
  g.invalidate();
  return true;
}

export function sealBlocker(state: GameState, stones: number): string | null {
  if (!state.clan?.founded) return 'Only a clan can seal an inheritance for its blood. Found one first.';
  if (inheritance(state).sealed && inheritance(state).sealed!.life === state.legacy.lives) return 'You have sealed this life’s inheritance already.';
  if (!(stones > 0)) return 'Seal something.';
  if (stones > Math.floor(state.spiritStones * SEAL_MAX_SHARE)) return `At most half of what you hold: ${amount(Math.floor(state.spiritStones * SEAL_MAX_SHARE))}.`;
  return null;
}

/** Seal stones in the clan's hall for the next life of your blood, opened at the realm you are now. */
export function sealInheritance(g: GameContext, stones: number): boolean {
  const s = g.state;
  const n = Math.floor(stones);
  if (sealBlocker(s, n)) return false;
  const inh = inheritance(s);
  spendStones(s, n, 'Graves and inheritances');
  // A seal already waiting from an earlier life is added to (what is still held of it), not lost.
  const before = inh.sealed && inh.sealed.life < s.legacy.lives ? inh.sealed.stones - (inh.sealed.released ?? 0) : 0;
  inh.sealed = { stones: before + n, realm: s.player.realm, life: s.legacy.lives, released: 0 };
  g.log(`🏮 You seal ${amount(n)} spirit stones in ${s.clan.name}’s hall, for the next of your blood to reach ${realmTitle(s.player.realm)}.`, 'info');
  g.invalidate();
  return true;
}

/** The seal waiting for this life: from an earlier life, opened once you reach its realm. */
export function sealWaiting(state: GameState): Inheritance['sealed'] {
  const sealed = inheritance(state).sealed;
  return sealed && sealed.life < state.legacy.lives ? sealed : null;
}

/**
 * How a seal is released to the next life (Aaru and Legion, 2026-12-03: it came all at once, late):
 * a part at birth and a part as each realm is reached again, up to the realm it was sealed in. Each
 * part is worth about the same minutes of play at its realm (the same number of kills' stones,
 * stonesPerKill), and the realm it was sealed in takes what is left. The total is the seal's.
 */
export function sealPlan(sealed: { stones: number; realm: number }): { realm: number; stones: number }[] {
  const top = Math.max(0, sealed.realm);
  if (top === 0) return [{ realm: 0, stones: sealed.stones }];
  // A tenth at birth, so the new life starts with something in hand; the rest by realm. A realm never
  // gets less than the one before it (stones per kill dip here and there, and a later part that shrank
  // read as a mistake).
  const birth = Math.floor(sealed.stones * SEAL_AT_BIRTH);
  let most = 1;
  const weights = Array.from({ length: top }, (_, i) => (most = Math.max(most, stonesPerKill(i + 1))));
  const sum = weights.reduce((a, b) => a + b, 0);
  const rest = sealed.stones - birth;
  const plan = [{ realm: 0, stones: birth }, ...weights.map((w, i) => ({ realm: i + 1, stones: i + 1 < top ? Math.floor((rest * w) / sum) : 0 }))];
  plan[top].stones = sealed.stones - plan.slice(0, top).reduce((a, p) => a + p.stones, 0);
  return plan;
}

/** The share of a seal handed over at birth. */
export const SEAL_AT_BIRTH = 0.1;

/** Stones of the waiting seal released by the realm you have reached and not yet paid out. */
export function sealDue(state: GameState): number {
  const sealed = sealWaiting(state);
  if (!sealed) return 0;
  const reached = sealPlan(sealed).filter((p) => p.realm <= state.player.realm).reduce((a, p) => a + p.stones, 0);
  return Math.max(0, reached - (sealed.released ?? 0));
}

/** What the waiting seal still holds, and the parts to come: the realm each opens at. */
export function sealStillHeld(state: GameState): { held: number; next: { realm: number; stones: number }[] } {
  const sealed = sealWaiting(state);
  if (!sealed) return { held: 0, next: [] };
  return {
    held: sealed.stones - (sealed.released ?? 0),
    next: sealPlan(sealed).filter((p) => p.realm > state.player.realm && p.stones > 0),
  };
}

export function openSealBlocker(state: GameState): string | null {
  const sealed = sealWaiting(state);
  if (!sealed) return 'Nothing is sealed for you.';
  if (!state.clan?.founded) return 'The clan’s hall is where it waits.';
  if (sealDue(state) <= 0) {
    const next = sealStillHeld(state).next[0];
    return next ? `Its next part opens at ${realmTitle(next.realm)}.` : 'Nothing more is due.';
  }
  return null;
}

/** Take the parts of the seal your realm has opened (each step does this as you reach a realm). */
export function openSeal(g: GameContext): boolean {
  const s = g.state;
  const sealed = sealWaiting(s);
  if (!sealed || openSealBlocker(s)) return false;
  const due = sealDue(s);
  sealed.released = (sealed.released ?? 0) + due;
  earnStones(s, due, 'Graves and inheritances');
  const left = sealed.stones - sealed.released;
  if (left <= 0) {
    inheritance(s).sealed = null;
    g.log(`🏮 The last of the seal in ${s.clan.name}’s hall opens to you: ${amount(due)} spirit stones, left for you by your blood.`, 'success');
  } else {
    g.log(`🏮 Part of the seal in ${s.clan.name}’s hall opens to you: ${amount(due)} spirit stones, left for you by your blood. ${amount(left)} more wait for the realms ahead.`, 'success');
  }
  g.invalidate();
  return true;
}

/** What the ending life hands the next, beyond its grave (systems/legacy.ts, rebirthState). */
export function handDown(old: GameState, life: number, name: string, realm: number): Inheritance {
  let inh = addGrave(inheritance(old), digGrave(old, life, name, realm));
  // Lost recipes found: the hands remember them.
  inh = { ...inh, recipes: [...new Set([...inh.recipes, ...(old.roads?.recipes ?? [])])] };
  // A sect you rose in remembers you; one risen in further in this life replaces an older memory.
  const sect = old.sect;
  if (sect?.id && sect.rank >= SECT_REMEMBERS_RANK) inh = { ...inh, sectLine: { id: sect.id, rank: sect.rank, total: sect.totalContribution } };
  return inh;
}

/** Joining a sect an earlier life rose in: it remembers you (systems/sect.ts, joinSect). */
export function sectRemembers(g: GameContext, sectId: string): void {
  const s = g.state;
  const line = inheritance(s).sectLine;
  if (!line || line.id !== sectId || line.claimedLife === s.legacy.lives) return;
  const gift = Math.floor(line.total * SECT_REMEMBERED_SHARE);
  line.claimedLife = s.legacy.lives;
  if (gift <= 0) return;
  s.sect.contribution += gift;
  s.sect.totalContribution += gift;
  g.log(`📜 An old elder of the ${SECT_BY_ID[sectId]?.name ?? 'sect'} looks at you a long time, then sends for a ledger in a hand you know. The sect remembers what you gave it: ${amount(gift)} contribution.`, 'success');
}

// ── The World Below ──────────────────────────────────────

export function inBelow(state: GameState): boolean {
  return !isTravelling(state) && mapLayerOf(currentRegionId(state)) === 'below';
}

let belowGoods: string[] | null = null;
/** What the Ghost Market trades: everything that drops below, and the essence of the place. */
function ghostGoods(): string[] {
  if (belowGoods) return belowGoods;
  const ids = new Set<string>(['nether_essence']);
  for (const r of REGIONS.filter((x) => x.below)) for (const m of r.monsters) for (const l of MONSTERS[m]?.loot ?? []) if (ITEMS[l.itemId]?.sellPrice) ids.add(l.itemId);
  belowGoods = [...ids].filter((id) => ITEMS[id]);
  return belowGoods;
}

export interface GhostLot {
  id: string;
  itemId: string;
  qty: number;
  price: number;
  contested: boolean;
}

/** Today's lots in the Ghost Market, wherever below you stand; the last is contested. */
export function ghostLots(state: GameState): GhostLot[] {
  if (!inBelow(state)) return [];
  const day = today(state);
  const rng = tableRng(state, `ghost:${day}`);
  const worth = landKillWorth(currentRegionId(state));
  // What this land's dead can afford to trade: nothing worth more than five of its kills a piece.
  const all = ghostGoods();
  const fits = all.filter((id) => ITEMS[id].sellPrice <= worth * 5);
  const goods = fits.length ? fits : [...all].sort((a, b) => ITEMS[a].sellPrice - ITEMS[b].sellPrice).slice(0, 3);
  const out: GhostLot[] = [];
  // Where you are Notorious, the dead set out one lot more, and cheaper (systems/renown.ts).
  const wide = notoriousHere(state);
  const lots = GHOST_LOTS + (wide ? 1 : 0);
  for (let i = 0; i < lots; i++) {
    const itemId = goods[Math.floor(nextFloat(rng) * goods.length)];
    const each = ITEMS[itemId].sellPrice;
    const qty = Math.max(1, Math.round((worth * 5) / Math.max(1, each)));
    const contested = i === lots - 1;
    const price = Math.round(each * qty * GHOST_PRICE_MULT * (contested ? CONTESTED_PRICE : 1) * (wide ? 1 - GHOST_INFAMY_OFF : 1));
    const id = `${day}:${i}`;
    if (!finds(state).ghostBought.includes(id)) out.push({ id, itemId, qty, price, contested });
  }
  return out;
}

export function ghostBlocker(state: GameState, lot: GhostLot): string | null {
  if (!inBelow(state)) return 'The Ghost Market is in the World Below.';
  if (state.spiritStones < lot.price) return `It costs ${amount(lot.price)} spirit stones.`;
  return null;
}

/** Buy a lot. A contested one's rival waits outside: beat them or lose it, and what you paid. */
export function buyGhostLot(g: GameContext, lotId: string): boolean {
  const s = g.state;
  const lot = ghostLots(s).find((x) => x.id === lotId);
  if (!lot || ghostBlocker(s, lot)) return false;
  spendStones(s, lot.price, 'The Ghost Market');
  const f = finds(s);
  f.ghostBought.push(lot.id);
  f.ghostBought = f.ghostBought.filter((id) => Number(id.split(':')[0]) >= today(s));
  const name = `${lot.qty} ${ITEMS[lot.itemId]?.name ?? lot.itemId}`;
  if (lot.contested) {
    const me = playerDuelStats(g);
    const rival = rivalFoe(me);
    const r = simulateFight(s.rng, me, s.player.hp, rival, rival.maxHp, ARENA_FIGHT_SEC);
    s.player.hp = Math.max(1, Math.round(r.playerHp));
    if (!r.won) {
      g.log(`👻 The ghost who bid against you was waiting at the market’s edge. They take ${name} out of your hands and are gone into the fog.`, 'danger');
      g.invalidate();
      return false;
    }
    g.log(`👻 The ghost who bid against you was waiting at the market’s edge. You leave them there, and ${name} is yours.`, 'loot');
  } else {
    g.log(`👻 You buy ${name} in the Ghost Market, paid in stones that feel colder as they go.`, 'loot');
  }
  addItem(s, lot.itemId, lot.qty);
  g.invalidate();
  return true;
}

/**
 * A foe made from your own strength, scaled: a cultivator of the generic ladder (rivals.ts) is no match
 * for one in good gear, and a master you could always beat would make the year's waiting pointless.
 * So each of these is you, a little weaker or stronger, with no root's gifts and no element.
 */
export function mirror(me: DuelStats, mult: number): DuelStats {
  // Spread over vitality and attack alike, so twice the foe is about twice as hard, not four times.
  const k = Math.sqrt(mult);
  return { ...me, maxHp: me.maxHp * k, attack: me.attack * k, element: null, mastered: undefined };
}

function arenaFoe(me: DuelStats, round: number): DuelStats {
  return mirror(me, ARENA_FIRST + ARENA_STEP * (round - 1));
}

function masterFoe(me: DuelStats): DuelStats {
  return mirror(me, MASTER_AHEAD);
}

function rivalFoe(me: DuelStats): DuelStats {
  return mirror(me, CONTESTED_AHEAD);
}

/** Your odds, from the vitality you have now, against a master, the arena's first and last rounds, and a contested lot's rival. */
export function findOdds(g: GameContext): { master: number; arenaFirst: number; arenaLast: number; rival: number } {
  const s = g.state;
  const me = playerDuelStats(g);
  const odds = (foe: DuelStats, sec: number) => fightOdds(me, s.player.hp, foe, sec, 30);
  return {
    master: odds(masterFoe(me), MASTER_FIGHT_SEC),
    arenaFirst: odds(arenaFoe(me, 1), ARENA_FIGHT_SEC),
    arenaLast: odds(arenaFoe(me, ARENA_ROUNDS), ARENA_FIGHT_SEC),
    rival: odds(rivalFoe(me), ARENA_FIGHT_SEC),
  };
}

export function arenaBlocker(state: GameState): string | null {
  if (!inBelow(state)) return 'The Arena of the Drowned is in the World Below.';
  if (finds(state).arenaWeek === boardWeek(state)) return 'You have fought this week. The drowned rest until the next.';
  if (state.player.hp <= 1) return 'You are too hurt to step onto the sand.';
  return null;
}

/** Fight the week's ladder: round after round against rising foes, paid for each won, until one falls. */
export function fightArena(g: GameContext): { won: number; paid: number } | null {
  const s = g.state;
  if (arenaBlocker(s)) return null;
  finds(s).arenaWeek = boardWeek(s);
  const worth = landKillWorth(currentRegionId(s));
  let hp = s.player.hp;
  let won = 0;
  let paid = 0;
  for (let round = 1; round <= ARENA_ROUNDS; round++) {
    const me = playerDuelStats(g);
    const foe = arenaFoe(me, round);
    const r = simulateFight(s.rng, me, hp, foe, foe.maxHp, ARENA_FIGHT_SEC);
    hp = Math.max(1, Math.round(r.playerHp));
    if (!r.won) break;
    won++;
    paid += Math.round(worth * ARENA_PAY_KILLS * round);
  }
  s.player.hp = hp;
  if (paid > 0) earnStones(s, paid, 'The Arena of the Drowned');
  addStat(s, 'arenaRounds', won);
  g.log(
    won === ARENA_ROUNDS
      ? `🏟️ You stand alone on the sand of the Arena of the Drowned after all ${ARENA_ROUNDS} rounds. The dead in the stands pay ${amount(paid)} spirit stones.`
      : `🏟️ The Arena of the Drowned: ${won} of ${ARENA_ROUNDS} rounds won${paid ? `, for ${amount(paid)} spirit stones` : ''}, before round ${won + 1} put you down.`,
    won ? 'success' : 'danger',
  );
  g.invalidate();
  return { won, paid };
}
