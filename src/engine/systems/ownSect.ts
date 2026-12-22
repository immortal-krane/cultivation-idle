import { pavilionShelf } from '../../data/pathManuals';
import { CORE_TIERS, coreId } from '../../data/beastCores';
import { ITEMS } from '../../data/items';
import { wardMult } from './quietRealms';
import { abilityValue } from './daoAbilities';
import { ROOT_GRADES } from '../../data/roots';
import { sectGearShelf } from '../../data/sectGear';
import { UPPER_OPENS } from '../../data/upperMap';
import {
  DISCIPLE_GIVEN,
  DISCIPLE_SURNAMES,
  discipleCap,
  discipleOutput,
  BANQUET_EVERY_DAYS,
  BANQUET_KILLS_PER_DISCIPLE,
  BANQUET_LOYALTY,
  TOURNAMENT_REPUTATION,
  TOURNAMENT_REPUTATION_CAP,
  discipleRealmCap,
  DISBAND_WAIT_DAYS,
  groundsCost,
  LOYALTY_DRIFT_DOWN,
  LOYALTY_DRIFT_UP,
  hallCap,
  MAX_GROUNDS,
  sectBand,
  type SectBand,
  FOUND_COST,
  FOUND_REALM_REQ,
  gateStrength,
  GRADUATE_LOYALTY,
  GRADUATE_MIN_REALM,
  HALLS,
  HALL_BY_ID,
  hallUpgradeCost,
  hallUpgradeInputs,
  RAID_HELD_IN_PERSON_LOYALTY,
  RAID_HELD_LOYALTY,
  raidIntervalDays,
  raidParty,
  raidPower,
  RAID_SWING,
  RAID_WARNING_DAYS,
  RECRUIT_GRADE_WEIGHTS,
  recruitIntervalDays,
  reputationTier,
  SPECIALTY_BY_ID,
  type Duty,
  growthTalent,
  LECTURE_REPUTATION,
  LECTURE_REPUTATION_CAP,
} from '../../data/ownSect';
import { MOMENTS } from '../../data/sectLife';
import { ELDER_BY_ID } from '../../data/sectElders';
import { anElderOf } from './elders';
import { allyHelp, diplomacyDay, enemies, peaceTribute, raidingSect } from './diplomacy';
import { VEINS, type VeinDef } from '../../data/veins';
import { WAR_RAID_INTERVAL } from '../../data/diplomacy';
import { COMMON_TREASURY, SECT_BY_ID, UPPER_SECTS, type Alignment } from '../../data/sects';
import type { Modifier, RootGrade } from '../../data/types';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../../data/time';
import { chance, nextFloat, randInt, weightedPick } from '../rng';
import { addStat, createInitialState, type DiscipleState, type GameContext, type GameState, type IncomingRaid, earnStones, spendStones } from '../state';
import { addItem, haveForCost, payCost, removeItem } from './inventory';
import { outerDay, outerWorth } from './lowerRealms';
import { GIFT_WARMTH, isNurturing, nurtureStep } from './nurture';
import { localDateKey } from './time';
import { stonesPerKill } from './map';
import { inSeclusion, noteMissed } from './seclusion';
import { breakThrough, dutyWorth, forget, guardWorth, lifeDay, newLife, noteMoment, sectLog, traitOf } from './sectLife';
import { amount, an } from '../numText';

// Founding your own sect. See docs/SPEC.md (M9) §2.

/** Whole in-game days since the world began. */
function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/** Never simulate more than this many days in one catch-up, however long the player was away. */
const MAX_CATCHUP_DAYS = 120;

export function hallLevel(state: GameState, id: string): number {
  return state.ownSect.halls[id] ?? 0;
}

/** Why you cannot found a sect yet, or null when you can. */
export function foundBlocker(state: GameState): string | null {
  if (state.ownSect.founded) return 'You already lead a sect.';
  const since = state.ownSect.disbandedDay >= 0 ? dayIndex(state) - state.ownSect.disbandedDay : Infinity;
  if (since < DISBAND_WAIT_DAYS) return `Your last sect is barely cold. ${DISBAND_WAIT_DAYS - since} more days before anyone would follow you again.`;
  if (state.player.realm < FOUND_REALM_REQ) {
    return 'Only a Nascent Soul cultivator can raise a sect that anyone will take seriously.';
  }
  if (state.sect.id) return 'Leave your current sect first. You cannot serve and lead.';
  if (state.spiritStones < FOUND_COST) return `You need ${amount(FOUND_COST)} spirit stones.`;
  return null;
}

/** Name on the Gate (Imprint Tree): the sect you died leading, offered back once you could found one. */
export function inheritableSect(state: GameState) {
  const line = state.legacy.carry?.active.imp?.sectLine;
  if (!line || line.taken || (state.legacy.perks.nameOnGate ?? 0) <= 0) return null;
  return line;
}

/** Why the sect of your past life cannot be taken up now, or null. Founding's own rules, without its fee. */
export function inheritBlocker(state: GameState): string | null {
  if (!inheritableSect(state)) return 'No sect of yours waits from a life before.';
  const b = foundBlocker(state);
  return b && !b.startsWith('You need') ? b : null;
}

/** Take up the sect you died leading: its halls, grounds, lower realms taken, standing and name, with no founding fee. */
export function inheritSect(ctx: GameContext, now: number): boolean {
  const s = ctx.state;
  const line = inheritableSect(s);
  if (!line || inheritBlocker(s)) return false;
  line.taken = true;
  const o = s.ownSect;
  o.founded = true;
  o.name = line.name;
  o.alignment = line.alignment;
  o.specialty = SPECIALTY_BY_ID[line.specialty] ? line.specialty : o.specialty;
  o.foundedAt = now;
  o.halls = { discipleHall: 1, ...line.halls };
  o.grounds = line.grounds;
  o.conquered = line.conquered;
  o.outer = [...line.outer];
  o.submitted = [...line.submitted];
  o.reputation = line.reputation;
  // The other sects remember how they stood toward it: regard and any pact, the day-to-day reset.
  for (const [id, r] of Object.entries(line.relations ?? {})) {
    const was = o.relations[id];
    o.relations[id] = { ...(was ?? { giftDay: -1, strikeDay: -1, wins: 0 }), regard: r.regard, pact: r.pact, wins: 0, suing: false };
  }
  o.incomeDay = dayIndex(s);
  o.log = [{ at: now, text: `${line.name} remembers its founder. The gate opens again.` }];
  // Its disciples come back with it, at most at your realm (one roster with A Disciple Remembers).
  for (const d of s.legacy.marks?.roster ?? []) {
    if (d.origin !== 'sect' || d.returned) continue;
    if (rejoinSect(ctx, { name: d.name, gender: d.gender, grade: d.grade, trait: d.trait, realm: Math.min(4, s.player.realm), lives: d.lives.length })) d.returned = true;
  }
  ctx.log(`🏯 Name on the Gate: ${line.name} is yours again, as you left it.`, 'realm');
  ctx.invalidate();
  return true;
}

export function foundSect(
  ctx: GameContext,
  name: string,
  alignment: Alignment,
  specialty: string,
  now: number,
): boolean {
  const s = ctx.state;
  if (foundBlocker(s)) return false;
  const trimmed = name.trim().slice(0, 28);
  if (!trimmed) return false;
  if (!SPECIALTY_BY_ID[specialty]) return false;

  spendStones(s, FOUND_COST, 'Your sect');
  s.ownSect.founded = true;
  s.ownSect.name = trimmed;
  s.ownSect.alignment = alignment;
  s.ownSect.specialty = specialty;
  s.ownSect.foundedAt = now;
  s.ownSect.halls = { discipleHall: 1 };
  s.ownSect.incomeDay = dayIndex(s);
  s.ownSect.log = [{ at: now, text: `${trimmed} is founded. The mountain has a name.` }];
  ctx.log(`🏯 You found ${trimmed}. The first stone is laid.`, 'realm');
  ctx.invalidate();
  return true;
}

/** A count from an amount that may be under one a day: the whole, and the rest as a chance of one more. */
function some(s: GameState, amount: number): number {
  const whole = Math.floor(amount);
  return whole + (chance(s.rng, amount - whole) ? 1 : 0);
}

/** The core tier a band's Beast Garden herds of itself. */
export function bandCoreTier(band: SectBand): number {
  return Number(band.core.replace('beast_core_', '')) || 1;
}

/**
 * What the Beast Garden herds (Inirlan, 2026-11-10; roadmap stage 66): the tier you chose, at or below
 * the band's own, and twice as many for each tier lower, so the herd is worth about the same in cores.
 */
export function herdedCore(state: GameState, band: SectBand): { tier: number; id: string; mult: number } {
  const top = bandCoreTier(band);
  const tier = Math.max(1, Math.min(top, state.ownSect.herdCore ?? top));
  return { tier, id: coreId(tier), mult: 2 ** (top - tier) };
}

/** Choose the core tier the Beast Garden herds, or null for the band's own. */
export function setHerdCore(state: GameState, tier: number | null): void {
  if (tier === null) delete state.ownSect.herdCore;
  else state.ownSect.herdCore = Math.max(1, Math.min(CORE_TIERS, Math.round(tier)));
}

/** The sect's band (data/ownSect.ts, SECT_BANDS): its strongest disciple's realm, no higher than yours. */
export function sectRealm(state: GameState): number {
  const best = state.ownSect.disciples.reduce((m, d) => Math.max(m, d.realm), 0);
  return Math.min(best, state.player.realm);
}

/** Why the grounds cannot be expanded now, or null. */
export function sectGroundsBlocker(state: GameState): string | null {
  if (!state.ownSect.founded) return 'Found a sect first.';
  const done = state.ownSect.grounds ?? 0;
  if (done >= MAX_GROUNDS) return 'The mountain is yours to its edges.';
  if (state.spiritStones < groundsCost(done, state.player.realm)) return 'Not enough spirit stones.';
  return null;
}

/** Expand the grounds: every hall may rise a level higher, and the sect houses and raises more. */
export function expandSectGrounds(ctx: GameContext): boolean {
  const s = ctx.state;
  if (sectGroundsBlocker(s)) return false;
  const done = s.ownSect.grounds ?? 0;
  spendStones(s, groundsCost(done, s.player.realm), 'Your sect');
  s.ownSect.grounds = done + 1;
  sectLog(ctx, 'The grounds are expanded: new terraces cut, the walls carried further down the mountain.');
  ctx.log(`⛰️ ${s.ownSect.name}'s grounds are expanded (${done + 1} of ${MAX_GROUNDS}). Every hall may rise a level higher.`, 'success');
  ctx.invalidate();
  return true;
}

export function hallUpgradeBlocker(state: GameState, id: string): string | null {
  const def = HALL_BY_ID[id];
  if (!def) return 'Unknown hall.';
  if (!state.ownSect.founded) return 'Found a sect first.';
  const level = hallLevel(state, id);
  const cap = hallCap(state.ownSect.grounds ?? 0);
  if (level >= cap) return (state.ownSect.grounds ?? 0) < MAX_GROUNDS ? 'At its full height on these grounds. Expand them to build higher.' : 'Already at its full height.';
  if (state.spiritStones < hallUpgradeCost(def, level, state.player.realm)) return 'Not enough spirit stones.';
  for (const input of hallUpgradeInputs(def, level)) {
    if (haveForCost(state, input.itemId) < input.qty) {
      return `Needs ${input.qty} ${ITEMS[input.itemId]?.name ?? input.itemId}.`;
    }
  }
  return null;
}

export function upgradeHall(ctx: GameContext, id: string): boolean {
  const s = ctx.state;
  if (hallUpgradeBlocker(s, id)) return false;
  const def = HALL_BY_ID[id];
  const level = hallLevel(s, id);
  spendStones(s, hallUpgradeCost(def, level, s.player.realm), 'Your sect');
  for (const input of hallUpgradeInputs(def, level)) payCost(s, input.itemId, input.qty);
  s.ownSect.halls[id] = level + 1;
  ctx.log(`${def.icon} ${def.name} rises to level ${level + 1}.`, 'success');
  ctx.invalidate();
  return true;
}

/** Reputation is what the sect is, not a currency: it is recomputed from what you have built. */
export function computeReputation(state: GameState): number {
  const halls = HALLS.reduce((sum, h) => sum + hallLevel(state, h.id) * 60, 0);
  const disciples = state.ownSect.disciples.reduce(
    (sum, d) => sum + 20 + d.realm * 35 + discipleOutput(d.realm, d.grade) * 6,
    0,
  );
  const raids = state.ownSect.raidsWon * 40 + (state.ownSect.conquered ?? 0) * 25 + Math.min(100, state.ownSect.bouts?.wins ?? 0) * 10;
  // A sect known for its tournament (systems/sectTournament.ts), up to a point.
  const tournaments = Math.min(TOURNAMENT_REPUTATION_CAP, state.ownSect.tournaments ?? 0) * TOURNAMENT_REPUTATION;
  // And for the lectures its leader gives (systems/immortal.ts), up to a point.
  const lectures = Math.min(LECTURE_REPUTATION_CAP, state.ownSect.lectures ?? 0) * LECTURE_REPUTATION;
  return Math.round(halls + disciples + raids + tournaments + lectures);
}

/** Spirit roots from the weakest up, for the gate's filter. */
export const GATE_ROOTS: RootGrade[] = ['pseudo', 'mixed', 'human', 'earth', 'variant', 'heavenly'];

/** Whether the gate takes this root in. */
export function rootPasses(gate: RootGrade | null | undefined, grade: RootGrade): boolean {
  return !gate || GATE_ROOTS.indexOf(grade) >= GATE_ROOTS.indexOf(gate);
}

export function setGateRoot(ctx: GameContext, root: RootGrade | null): void {
  ctx.state.ownSect.gateRoot = root;
  ctx.invalidate();
}

/** What leading a sect gives you personally: your specialty, plus the spirit vein under it. */
export function ownSectModifiers(state: GameState): Modifier[] {
  if (!state.ownSect.founded) return [];
  const out: Modifier[] = [];
  const spec = SPECIALTY_BY_ID[state.ownSect.specialty];
  if (spec) {
    // The sect's own standing sharpens what it is known for.
    const tier = reputationTier(state.ownSect.reputation).index;
    const scale = 1 + tier * 0.25;
    for (const m of spec.modifiers) out.push({ key: m.key, value: Math.round(m.value * scale * 10) / 10 });
  }
  const vein = hallLevel(state, 'spiritVein');
  if (vein > 0) out.push({ key: 'cultivationPct', value: vein * 6 });
  // A sect that submitted teaches yours something of what it knows (O_foR_LiL_olD): half of what it gives a new disciple of its own.
  for (const id of state.ownSect.submitted ?? []) {
    for (const m of SECT_BY_ID[id]?.modifiers ?? []) out.push({ key: m.key, value: m.value * SUBMITTED_SHARE });
  }
  return out;
}

/** A disciple remembered from a life before takes their place in your sect again (A Disciple Remembers, Name on the Gate). */
export function rejoinSect(ctx: GameContext, who: { name: string; gender: DiscipleState['gender']; grade: RootGrade; trait?: string; realm: number; lives: number }): boolean {
  const s = ctx.state;
  if (!s.ownSect.founded || s.ownSect.disciples.length >= discipleCap(hallLevel(s, 'discipleHall'), s.ownSect.grounds ?? 0)) return false;
  const d = newDisciple(ctx, s.time.worldSec, who);
  d.realm = who.realm;
  d.loyalty = 60;
  if (who.trait) d.trait = who.trait;
  d.lives = who.lives;
  s.ownSect.disciples.push(d);
  return true;
}

function newDisciple(ctx: GameContext, now: number, over?: { name: string; gender: DiscipleState['gender']; grade: RootGrade }): DiscipleState {
  const s = ctx.state;
  const grade = over?.grade ?? (weightedPick(s.rng, RECRUIT_GRADE_WEIGHTS, (e) => e.weight).grade as RootGrade);
  const surname = DISCIPLE_SURNAMES[randInt(s.rng, 0, DISCIPLE_SURNAMES.length - 1)];
  const given = DISCIPLE_GIVEN[randInt(s.rng, 0, DISCIPLE_GIVEN.length - 1)];
  const who = over ? { name: over.name, gender: over.gender } : { name: `${surname} ${given}`, gender: (chance(s.rng, 0.5) ? 'male' : 'female') as DiscipleState['gender'] };
  return {
    uid: s.ownSect.nextDiscipleUid++,
    ...who,
    ...newLife(s.rng, dayIndex(s), who, 'joined'),
    grade,
    // A better root tends to arrive already further along.
    realm: grade === 'heavenly' || grade === 'variant' ? 1 : 0,
    progress: 0,
    loyalty: 55 + randInt(s.rng, 0, 20),
    duty: 'cultivating',
    joinedAt: now,
  };
}

// ── Loyalty, banquets and disbanding ───────────────────────────────────

/** Whether loyalty rises on its own today: the sect's name has spread, or your karma is good. */
export function loyaltyRises(state: GameState): boolean {
  return reputationTier(state.ownSect.reputation).index * 3 + (state.player.karma ?? 0) / 40 > 0;
}

export function banquetCost(state: GameState): number {
  const kills = Math.max(10, state.ownSect.disciples.length * BANQUET_KILLS_PER_DISCIPLE);
  const raw = stonesPerKill(state.player.realm) * kills;
  const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, raw))) - 2));
  return Math.round(raw / p) * p;
}

export function banquetBlocker(state: GameState): string | null {
  if (!state.ownSect.founded) return 'Found a sect first.';
  if (!state.ownSect.disciples.length) return 'Nobody to feast.';
  const since = state.ownSect.banquetDay >= 0 ? dayIndex(state) - state.ownSect.banquetDay : Infinity;
  if (since < BANQUET_EVERY_DAYS) return `The last banquet was ${since} ${since === 1 ? 'day' : 'days'} ago. Again in ${BANQUET_EVERY_DAYS - since}.`;
  if (state.spiritStones < banquetCost(state)) return 'Not enough spirit stones.';
  return null;
}

/**
 * A banquet in the main hall (XjoeCZ: loyalty rose too slowly against a failed assault): stones for
 * loyalty, every disciple at home, once in ten days.
 */
export function holdBanquet(ctx: GameContext): boolean {
  const s = ctx.state;
  if (banquetBlocker(s)) return false;
  spendStones(s, banquetCost(s), 'Your sect');
  s.ownSect.banquetDay = dayIndex(s);
  for (const d of s.ownSect.disciples) if (!d.away) d.loyalty = Math.min(100, d.loyalty + BANQUET_LOYALTY);
  sectLog(ctx, 'A banquet in the main hall: spirit wine, a roasted beast, and nobody asked to stand guard tonight.');
  ctx.log(`🍶 A banquet for ${s.ownSect.name}: +${BANQUET_LOYALTY} loyalty to every disciple at home.`, 'success');
  ctx.invalidate();
  return true;
}

/**
 * Disband your sect (El asked; the owner's price): what it had waiting is collected, the halls,
 * grounds and disciples are lost, any vein you held goes back to its sect, and a season must pass
 * before you can found another. The old sects remember how they regarded you.
 */
export function disbandSect(ctx: GameContext): boolean {
  const s = ctx.state;
  if (!s.ownSect.founded) return false;
  const name = s.ownSect.name;
  collectPending(ctx);
  for (const v of VEINS) if (s.veins.held[v.id] === 'you') s.veins.held[v.id] = v.heldBy;
  const relations = Object.fromEntries(
    Object.entries(s.ownSect.relations).map(([id, r]) => [id, { ...r, pact: null, suing: false, wins: 0 }]),
  );
  const fresh = createInitialState(0, 0).ownSect;
  s.ownSect = { ...fresh, nextDiscipleUid: s.ownSect.nextDiscipleUid, relations, disbandedDay: dayIndex(s) };
  ctx.log(`🏚️ ${name} is disbanded. The halls stand empty, and the disciples go down the mountain.`, 'warning');
  ctx.invalidate();
  return true;
}

// ── Your sect's own shelves (O_foR_LiL_olD) ─────────────────────────────
// A sect of your own had a Treasure Vault and a Scripture Pavilion with nothing in them to buy. As
// they rise they stock what the old sects' common treasury holds and the scrolls of your sect's path,
// and a sect that has submitted to yours adds its library. Bought with spirit stones: a sect master
// has no contribution to spend.

/** The share of a sect's own bonus that its submission teaches yours. */
export const SUBMITTED_SHARE = 0.5;
/** The share of a peace tribute a sect that submitted pays each month. */
export const SUBMITTED_TRIBUTE_SHARE = 0.25;

/** What a sect that submitted pays each month. */
export function submittedTribute(state: GameState): number {
  return Math.round(peaceTribute(state) * SUBMITTED_TRIBUTE_SHARE);
}

// An elite disciple from a sect that submitted: three to choose from each month, the same three all
// month (drawn from the month and the sect, not the dice), and one may be called.
export const ELITE_CANDIDATES = 3;
const ELITE_GRADES: { grade: RootGrade; weight: number }[] = [
  { grade: 'earth', weight: 6 },
  { grade: 'variant', weight: 3 },
  { grade: 'heavenly', weight: 1 },
];
export interface EliteCandidate {
  name: string;
  gender: DiscipleState['gender'];
  grade: RootGrade;
}
const monthOf = (state: GameState) => Math.floor(dayIndex(state) / DAYS_PER_MONTH);

export function eliteCandidates(state: GameState, sectId: string): EliteCandidate[] {
  let seed = monthOf(state) * 31 + 7;
  for (const ch of sectId) seed = (seed * 33 + ch.charCodeAt(0)) >>> 0;
  const rng = { seed };
  return Array.from({ length: ELITE_CANDIDATES }, () => ({
    name: `${DISCIPLE_SURNAMES[randInt(rng, 0, DISCIPLE_SURNAMES.length - 1)]} ${DISCIPLE_GIVEN[randInt(rng, 0, DISCIPLE_GIVEN.length - 1)]}`,
    gender: (chance(rng, 0.5) ? 'male' : 'female') as DiscipleState['gender'],
    grade: weightedPick(rng, ELITE_GRADES, (e) => e.weight).grade,
  }));
}

/** Why an elite disciple cannot be called from this sect now, or null. */
export function eliteBlocker(state: GameState, sectId: string): string | null {
  if (!(state.ownSect.submitted ?? []).includes(sectId)) return 'They have not submitted to you.';
  if (state.ownSect.eliteMonth?.[sectId] === monthOf(state)) return 'You have called one of theirs this month.';
  if (state.ownSect.disciples.length >= discipleCap(hallLevel(state, 'discipleHall'), state.ownSect.grounds ?? 0)) return 'Your Disciple Hall has no room.';
  return null;
}

/** Call one of a submitted sect's elite disciples to yours. */
export function takeElite(ctx: GameContext, sectId: string, index: number, now: number): boolean {
  const s = ctx.state;
  const who = eliteCandidates(s, sectId)[index];
  if (!who || eliteBlocker(s, sectId)) return false;
  const d = newDisciple(ctx, now, who);
  d.realm = Math.max(1, Math.min(discipleRealmCap(s.ownSect.grounds ?? 0, s.player.realm), s.player.realm - 1));
  d.loyalty = 45 + randInt(s.rng, 0, 10);
  s.ownSect.disciples.push(d);
  s.ownSect.eliteMonth = { ...(s.ownSect.eliteMonth ?? {}), [sectId]: monthOf(s) };
  sectLog(ctx, `${d.name}, an elite of the ${SECT_BY_ID[sectId].name}, comes over to your sect at your call.`);
  ctx.invalidate();
  return true;
}

/** Why this disciple cannot be given a gift now, or null. */
export function discipleGiftBlocker(state: GameState, uid: number, itemId: string, now: number): string | null {
  const d = state.ownSect.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (d.away) return 'They are away.';
  if (d.giftDate === localDateKey(now)) return 'They have had a gift from you today.';
  if (!isNurturing(itemId) || (state.bank[itemId] ?? 0) <= 0) return 'Choose something to give.';
  return null;
}

/** Give a disciple a pill, a Dao catalyst or a scroll: a step on their road, and loyalty. */
export function giveToDisciple(ctx: GameContext, uid: number, itemId: string, now: number): boolean {
  const s = ctx.state;
  if (discipleGiftBlocker(s, uid, itemId, now)) return false;
  const d = s.ownSect.disciples.find((x) => x.uid === uid)!;
  removeItem(s, itemId, 1);
  d.giftDate = localDateKey(now);
  d.loyalty = Math.min(100, d.loyalty + GIFT_WARMTH);
  d.progress += nurtureStep(itemId, d.realm);
  const ceiling = discipleRealmCap(s.ownSect.grounds ?? 0, s.player.realm);
  while (d.progress >= 1 && d.realm < ceiling) {
    d.progress -= 1;
    breakThrough(ctx, d, dayIndex(s));
  }
  if (d.realm >= ceiling) d.progress = Math.min(d.progress, 0.999);
  sectLog(ctx, `You give ${d.name} ${ITEMS[itemId].name}.`);
  ctx.invalidate();
  return true;
}

/** Which old sect's library holds the scrolls of each path a sect of your own can follow. */
export const PATH_LIBRARY: Record<string, string> = {
  sword: 'azureCloud',
  pill: 'hundredPills',
  body: 'heavenlyThunder',
  talisman: 'nineStar',
  seclusion: 'nineStar',
};
/** What a piece costs on your own shelves: its selling price, this many times over. */
export const OWN_SHELF_MARKUP = 4;

export interface OwnShelfEntry {
  itemId: string;
  price: number;
  /** Which hall stocks it, and the level it asks. */
  hall: 'treasureVault' | 'scripturePavilion';
  level: number;
  /** A submitted sect whose library it comes from, if it does. */
  from?: string;
}

const shelfPrice = (itemId: string) => Math.max(10, Math.round((ITEMS[itemId]?.sellPrice ?? 0) * OWN_SHELF_MARKUP));

/** Everything your sect's halls could stock: the levels they ask, and the price. */
export function ownShelves(state: GameState): OwnShelfEntry[] {
  const out: OwnShelfEntry[] = COMMON_TREASURY.map((e) => ({ itemId: e.itemId, price: shelfPrice(e.itemId), hall: 'treasureVault' as const, level: e.rank + 1 }));
  // A sect that submitted sends its own gear too, sold nowhere else but its own treasury.
  for (const id of state.ownSect.submitted ?? []) {
    for (const e of sectGearShelf(id)) out.push({ itemId: e.itemId, price: shelfPrice(e.itemId), hall: 'treasureVault', level: e.rank + 1, from: id });
  }
  const libraries = [PATH_LIBRARY[state.ownSect.specialty], ...(state.ownSect.submitted ?? [])].filter((id, i, all): id is string => !!id && all.indexOf(id) === i);
  for (const id of libraries) {
    for (const e of SECT_BY_ID[id]?.library ?? []) {
      if (out.some((o) => o.itemId === e.itemId)) continue;
      out.push({ itemId: e.itemId, price: shelfPrice(e.itemId), hall: 'scripturePavilion', level: e.rank + 1, ...(id !== PATH_LIBRARY[state.ownSect.specialty] ? { from: id } : {}) });
    }
  }
  // The routes' pavilion scrolls stand in every pavilion, your own included, whatever path it follows.
  for (const e of pavilionShelf()) {
    if (!out.some((o) => o.itemId === e.itemId)) out.push({ itemId: e.itemId, price: shelfPrice(e.itemId), hall: 'scripturePavilion', level: e.rank + 1 });
  }
  return out;
}

/** Why this cannot be bought from your sect's shelves now, or null. */
export function ownShelfBlocker(state: GameState, itemId: string, times = 1): string | null {
  const e = ownShelves(state).find((x) => x.itemId === itemId);
  if (!state.ownSect.founded || !e) return 'Not on your shelves.';
  if (hallLevel(state, e.hall) < e.level) return `Your ${HALL_BY_ID[e.hall].name} stocks it from level ${e.level}.`;
  // Whole copies only: a count below one paid you to take nothing (security audit, 2026-12-22).
  if (!Number.isInteger(times) || times < 1) return 'Choose how many.';
  if (state.spiritStones < e.price * times) return `Needs ${amount(e.price * times)} spirit stones.`;
  return null;
}

export function buyFromOwnShelf(ctx: GameContext, itemId: string, times = 1): boolean {
  const s = ctx.state;
  if (ownShelfBlocker(s, itemId, times)) return false;
  const e = ownShelves(s).find((x) => x.itemId === itemId)!;
  spendStones(s, e.price * times, 'Your sect');
  addItem(s, itemId, times);
  ctx.log(`Your sect's ${HALL_BY_ID[e.hall].name.toLowerCase()} gives you ${times > 1 ? `${times}× ` : ''}${ITEMS[itemId].name}.`, 'success');
  ctx.invalidate();
  return true;
}

// ── Peace terms (XjoeCZ: destroy a sect and absorb part of it) ──────────
// The six old sects are too much of the world to destroy. Beaten in a war, one sues for peace and
// you name the terms: its tribute, two of its disciples, or one of its spirit veins.

export type PeaceTerm = 'tribute' | 'disciples' | 'vein' | 'submit';
/** How many of their disciples come over when that is the term. */
export const TERMS_DISCIPLES = 2;

/** The vein a beaten sect still holds, which it would give up, or null. */
export function veinOfferedBy(state: GameState, sectId: string): VeinDef | null {
  return VEINS.find((v) => (state.veins.held[v.id] ?? v.heldBy) === sectId) ?? null;
}

export function termsBlocker(state: GameState, sectId: string, term: PeaceTerm): string | null {
  if (!state.ownSect.relations[sectId]?.suing) return 'They have not sued for peace.';
  if (term === 'disciples') {
    const room = discipleCap(hallLevel(state, 'discipleHall'), state.ownSect.grounds ?? 0) - state.ownSect.disciples.length;
    if (room <= 0) return 'Your Disciple Hall has no room for them.';
  }
  if (term === 'vein' && !veinOfferedBy(state, sectId)) return 'They hold no vein to give.';
  if (term === 'submit' && (state.ownSect.submitted ?? []).includes(sectId)) return 'They have submitted to you already.';
  return null;
}

/** Take the terms named, and the war is over. */
export function takeTerms(ctx: GameContext, sectId: string, term: PeaceTerm, now: number): string | null {
  const s = ctx.state;
  if (termsBlocker(s, sectId, term)) return null;
  const sect = SECT_BY_ID[sectId];
  const r = s.ownSect.relations[sectId];
  r.suing = false;
  let text: string;
  if (term === 'tribute') {
    const tribute = peaceTribute(s);
    s.ownSect.pending.stones += tribute;
    text = `The ${sect.name} pays ${amount(tribute)} spirit stones for peace.`;
  } else if (term === 'disciples') {
    const room = discipleCap(hallLevel(s, 'discipleHall'), s.ownSect.grounds ?? 0) - s.ownSect.disciples.length;
    const ceiling = discipleRealmCap(s.ownSect.grounds ?? 0, s.player.realm);
    const names: string[] = [];
    for (let i = 0; i < Math.min(TERMS_DISCIPLES, room); i++) {
      const d = newDisciple(ctx, now);
      // Trained in an old sect, and not glad to be here.
      d.realm = Math.max(1, Math.min(ceiling, s.player.realm - 1));
      d.grade = chance(s.rng, 0.5) ? 'earth' : 'human';
      d.loyalty = 35 + randInt(s.rng, 0, 10);
      s.ownSect.disciples.push(d);
      names.push(d.name);
    }
    text = `${names.join(' and ')} of the ${sect.name} come over to your sect as the price of peace. They are not glad of it yet.`;
  } else if (term === 'submit') {
    // O_foR_LiL_olD: make a beaten sect submit, and have what is theirs. Their founder's trial opens
    // to you as to their own supreme elders, and their library joins your sect's shelves.
    s.ownSect.submitted = [...(s.ownSect.submitted ?? []), sectId];
    text = `The ${sect.name} submits to your sect. Its founder's trial and its library are open to you now.`;
  } else {
    const vein = veinOfferedBy(s, sectId)!;
    s.veins.held[vein.id] = 'you';
    text = `The ${sect.name} gives up ${vein.name} as the price of peace. It is yours to hold.`;
  }
  sectLog(ctx, text);
  ctx.log(`🕊️ ${text}`, 'success');
  ctx.invalidate();
  return text;
}

/**
 * Why a disciple of your own lineage cannot join your sect yet, or null when they can. A player
 * asked what disciples were for once they had caught up; this is the answer: teach them, then send
 * them to the sect you built, where they work for it, and take on someone new.
 */
export function graduateBlocker(state: GameState, uid: number): string | null {
  const d = state.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (!state.ownSect.founded) return 'Found a sect of your own, and they can join it.';
  if (d.realm < GRADUATE_MIN_REALM) return 'Teach them through their first breakthrough before you send them anywhere.';
  if (state.ownSect.disciples.length >= discipleCap(hallLevel(state, 'discipleHall'), state.ownSect.grounds ?? 0)) {
    return 'Your sect has no room. Raise its Disciple Hall.';
  }
  return null;
}

/** A disciple of your lineage joins your sect: as far along as you taught them, and loyal. */
export function graduateDisciple(ctx: GameContext, uid: number): boolean {
  const s = ctx.state;
  if (graduateBlocker(s, uid)) return false;
  const d = s.lineage.disciples.find((x) => x.uid === uid)!;
  s.lineage.disciples = s.lineage.disciples.filter((x) => x.uid !== uid);
  s.ownSect.disciples.push({
    uid: s.ownSect.nextDiscipleUid++,
    name: d.name,
    gender: d.gender,
    grade: d.grade,
    // As far as you taught them: the sect's own limit (discipleRealmCap) is how far a disciple
    // climbs on their own, not a ceiling to cut your teaching down to (a player's disciples were
    // dropped to Spirit Severing on joining, with nothing said).
    realm: d.realm,
    progress: 0,
    loyalty: GRADUATE_LOYALTY,
    duty: 'cultivating',
    joinedAt: s.lastUpdate,
    ...newLife(s.rng, dayIndex(s), d, 'graduated'),
  });
  addStat(s, 'disciplesGraduated');
  sectLog(ctx, `${d.name}, your own disciple, joins the sect.`);
  ctx.log(`🎓 ${d.name} leaves your side for ${s.ownSect.name}, and takes your teaching with them.`, 'realm');
  ctx.invalidate();
  return true;
}

export function setDuty(ctx: GameContext, uid: number, duty: Duty): void {
  const d = ctx.state.ownSect.disciples.find((x) => x.uid === uid);
  if (!d) return;
  d.duty = duty;
  ctx.invalidate();
}

/** In-game days a newcomer can be sent home before they count as one of the sect. */
export const NEWCOMER_DAYS = 7;

/** Still a newcomer: sent home now, nobody else minds (deviantMAC: no way to turn one away). */
export function isNewcomer(state: GameState, d: DiscipleState): boolean {
  return state.lastUpdate - d.joinedAt < NEWCOMER_DAYS * DAY_REAL_SEC * 1000;
}

/** Open or close the gate to newcomers. */
export function setSectGate(ctx: GameContext, open: boolean): void {
  ctx.state.ownSect.gateOpen = open;
  sectLog(ctx, open ? 'The gate is opened to those who come asking.' : 'The gate is closed. Those who come asking are sent back down.');
  ctx.invalidate();
}

export function expelDisciple(ctx: GameContext, uid: number): void {
  const s = ctx.state;
  const d = s.ownSect.disciples.find((x) => x.uid === uid);
  if (!d) return;
  const newcomer = isNewcomer(s, d);
  s.ownSect.disciples = s.ownSect.disciples.filter((x) => x.uid !== uid);
  forget(s, uid);
  if (newcomer) {
    sectLog(ctx, `${d.name} is sent back down the mountain before they have settled.`);
  } else {
    // Expelling is noticed. The rest wonder who is next.
    for (const other of s.ownSect.disciples) other.loyalty = Math.max(0, other.loyalty - 4);
    sectLog(ctx, `${d.name} is struck from the register.`);
  }
  ctx.invalidate();
}

export function collectPending(ctx: GameContext): { stones: number; items: Record<string, number> } | null {
  const s = ctx.state;
  const p = s.ownSect.pending;
  if (p.stones <= 0 && !Object.keys(p.items).length) return null;
  const taken = { stones: p.stones, items: { ...p.items } };
  earnStones(s, p.stones, 'Your sect');
  for (const [id, qty] of Object.entries(p.items)) addItem(s, id, qty);
  s.ownSect.pending = { stones: 0, items: {} };
  ctx.invalidate();
  return taken;
}


/**
 * What the Treasure Vault pays in one in-game day. A third of a kill's worth of the sect's realm a
 * level, a little more with each disciple to twenty; the old mortal sum when that is more (a young
 * sect's vault is unchanged). A full vault with a full sect pays a fraction of what you would hunt in
 * the same day, never the whole of it.
 */
export function vaultDailyStones(state: GameState): number {
  const vault = hallLevel(state, 'treasureVault');
  if (vault <= 0) return 0;
  const n = state.ownSect.disciples.length;
  const mortal = vault * 260 * (1 + n * 0.08);
  const ofTheRealm = vault * (1 + Math.min(20, n) * 0.05) * stonesPerKill(sectRealm(state)) * 0.3;
  return Math.round(Math.max(mortal, ofTheRealm));
}

/** The steady monthly spirit stones of your own sect, by source. Raids and peace terms are not steady. */
export function monthlySectStones(state: GameState): { total: number; parts: { label: string; stones: number }[] } {
  const parts: { label: string; stones: number }[] = [];
  const vault = vaultDailyStones(state) * DAYS_PER_MONTH;
  if (vault > 0) parts.push({ label: 'Treasure Vault', stones: vault });
  const tribute = submittedTribute(state) * (state.ownSect.submitted ?? []).length;
  if (tribute > 0) parts.push({ label: 'Sects under yours', stones: tribute });
  return { total: parts.reduce((a, p) => a + p.stones, 0), parts };
}

function addPending(state: GameState, itemId: string, qty: number): void {
  if (qty <= 0) return;
  state.ownSect.pending.items[itemId] = (state.ownSect.pending.items[itemId] ?? 0) + qty;
}

/**
 * One in-game day of sect life: disciples grow, duties pay, recruits arrive, raids land. `today` is
 * true for the day it is now, rather than a day being caught up on: only a raid that comes today
 * can be seen on the road and met.
 */
function runDay(ctx: GameContext, now: number, day: number, today = false): void {
  const s = ctx.state;
  const sect = s.ownSect;

  // The month's tribute from every sect that submitted.
  if (day % DAYS_PER_MONTH === 0 && (sect.submitted ?? []).length) {
    const paid = submittedTribute(s) * sect.submitted.length;
    sect.pending.stones += paid;
    if (today) sectLog(ctx, `The sects under yours send their tribute: ${amount(paid)} spirit stones.`);
  }

  // ── Disciples cultivate ──────────────────────────────────────────
  const pavilion = hallLevel(s, 'scripturePavilion');
  for (const d of sect.disciples) {
    const talent = growthTalent(d.grade);
    const dutySpeed = d.duty === 'cultivating' && !d.away ? 2 : 1;
    d.progress += 0.012 * talent * dutySpeed * (1 + pavilion * 0.2) * (traitOf(d).cultivation ?? 1);
    const ceiling = discipleRealmCap(sect.grounds ?? 0, s.player.realm);
    while (d.progress >= 1 && d.realm < ceiling) {
      d.progress -= 1;
      breakThrough(ctx, d, day);
    }
    if (d.realm >= ceiling) d.progress = Math.min(d.progress, 0.999);

    // Loyalty drifts toward how well the sect is doing, and your own karma.
    d.loyalty = Math.max(0, Math.min(100, d.loyalty + (loyaltyRises(s) ? LOYALTY_DRIFT_UP * (traitOf(d).warmth ?? 1) : -LOYALTY_DRIFT_DOWN)));
  }

  // A disciple with nothing left to be loyal to walks down the mountain.
  const leaving = sect.disciples.filter((d) => d.loyalty <= 0);
  if (leaving.length) {
    sect.disciples = sect.disciples.filter((d) => d.loyalty > 0);
    for (const d of leaving) {
      forget(s, d.uid);
      sectLog(ctx, `${d.name} has left the sect without a word.`);
    }
  }

  // ── Duties pay out ───────────────────────────────────────────────
  const work: Partial<Record<Duty, number>> = {};
  for (const d of sect.disciples) work[d.duty] = (work[d.duty] ?? 0) + dutyWorth(d);
  const gathering = work.gathering ?? 0;
  const alchemy = work.alchemy ?? 0;
  // What the work yields follows the sect's band: its strongest disciple, no higher than you.
  const realmOfSect = sectRealm(s);
  const band = sectBand(realmOfSect);

  sect.pending.stones += vaultDailyStones(s);

  if (gathering > 0) {
    addPending(s, 'spirit_grass', Math.floor(gathering * 1.6));
    addPending(s, 'spirit_jade', Math.floor(gathering * 0.35));
    if (gathering >= 8) addPending(s, 'earth_marrow_crystal', Math.floor(gathering * 0.08));
  }

  const alchemyHall = hallLevel(s, 'alchemyHall');
  if (alchemyHall > 0 && alchemy > 0) {
    // A young sect's furnaces turn out qi pills by the dozen; a sect of the higher realms, now and
    // then its band's Ascension Pill (data/highCrafting.ts), at most one day in five. That pill costs
    // two hunted rare drops to brew: a sect that made one a day would make the hunt pointless.
    if (band.pill === 'qi_gathering_pill') addPending(s, band.pill, Math.floor((alchemy * alchemyHall) / 6));
    else if (chance(s.rng, Math.min(0.2, (alchemy * alchemyHall) / 3000))) addPending(s, band.pill, 1);
  }

  // ── The halls that make things (XjoeCZ), worked by their duty ─────────
  // Paced against your own hands: you gather about twenty of a band's best herb in a day, and a
  // middling sect (eight disciples of the Void, a hall at level five) brings in a few; only a full
  // sect on full grounds, every disciple on the one duty, passes your own day's work.
  const field = hallLevel(s, 'spiritField');
  const tending = work.tending ?? 0;
  if (field > 0 && tending > 0) {
    const herbs = some(s, tending * (0.03 + 0.012 * field));
    band.herbs.forEach((id, i) => addPending(s, id, Math.floor(herbs / band.herbs.length) + (i === 0 ? herbs % band.herbs.length : 0)));
  }
  const garden = hallLevel(s, 'beastGarden');
  const herding = work.herding ?? 0;
  if (garden > 0 && herding > 0) {
    const herd = herdedCore(s, band);
    addPending(s, herd.id, some(s, herding * (0.006 + 0.0025 * garden) * herd.mult));
    // And meat, which is most of what keeping beasts gives anyone (a player's Gu went hungry).
    addPending(s, 'beast_meat', some(s, herding * (0.3 + 0.1 * garden)));
    if (chance(s.rng, Math.min(0.03, 0.003 * garden))) {
      const egg = band.eggs[randInt(s.rng, 0, band.eggs.length - 1)];
      addPending(s, egg, 1);
      sectLog(ctx, `The Beast Garden has an egg in it that nobody saw laid: ${ITEMS[egg]?.name ?? egg}.`);
    }
  }
  const forge = hallLevel(s, 'forgeHall');
  const smithing = work.smithing ?? 0;
  if (forge > 0 && smithing > 0) {
    const ore = some(s, smithing * (0.03 + 0.012 * forge));
    band.ores.forEach((id, i) => addPending(s, id, Math.floor(ore / band.ores.length) + (i === 0 ? ore % band.ores.length : 0)));
  }

  outerDay(ctx);

  // ── Recruiting ───────────────────────────────────────────────────
  const cap = discipleCap(hallLevel(s, 'discipleHall'), sect.grounds ?? 0);
  if (sect.disciples.length < cap && sect.gateOpen !== false) {
    sect.recruitDays++;
    const need = recruitIntervalDays(hallLevel(s, 'discipleHall'), sect.reputation);
    if (sect.recruitDays >= need) {
      sect.recruitDays = 0;
      const d = newDisciple(ctx, now);
      // The gate turns away a root below what you asked for: fewer come, and better (O_foR_LiL_olD).
      if (rootPasses(sect.gateRoot, d.grade)) {
        sect.disciples.push(d);
        sectLog(ctx, `${d.name} asks to be taken in, and is.`);
      } else {
        sectLog(ctx, `${d.name} asks to be taken in, and is turned away at the gate: ${an(ROOT_GRADES[d.grade].name)}.`);
      }
    }
  }

  // ── Raids ────────────────────────────────────────────────────────
  if (sect.reputation >= 150) {
    sect.raidDays++;
    if (sect.raidDays >= raidEvery(s)) {
      sect.raidDays = 0;
      // One still on the road meets the gate before the next sets out.
      if (sect.raid) settleRaid(ctx, now);
      // Null when nobody is left to send one: every old sect your ally, and the Upper Lands still shut.
      const raid = rollRaid(s);
      // Sealed in, you cannot go and meet it; on a day already past, it has come and gone.
      if (!raid) {
        // Nobody comes.
      } else if (today && !inSeclusion(s)) {
        sect.raid = raid;
        const leader = raid.leader ? ELDER_BY_ID[raid.leader] : null;
        ctx.log(`⚔️ Raiders from the ${raid.from}${leader ? `, led by Elder ${leader.name},` : ''} are on the road to ${sect.name}.`, 'warning');
      } else resolveRaid(ctx, now, raid);
    }
  }

  // ── Their own lives: errands, moments, bonds, requests (sectLife.ts) ─
  lifeDay(ctx, day);
  // ── The old sects: regard drifts, untended alliances lapse (diplomacy.ts) ─
  diplomacyDay(ctx);

  sect.reputation = computeReputation(s);
}

/** Days between raids: a bigger name is hit more often, and a sect at war more often still. */
export function raidEvery(state: GameState): number {
  return Math.max(4, Math.round(raidIntervalDays(state.ownSect.reputation) * (enemies(state).length ? WAR_RAID_INTERVAL : 1)));
}

/** How strong the gate is today: the Guardian Formation and every disciple on guarding duty. */
export function sectDefence(state: GameState): number {
  const guards = state.ownSect.disciples.reduce((sum, d) => sum + guardWorth(d), 0);
  // Allies stand at your gate when somebody else comes for it (diplomacy.ts).
  // And the weight of the outer disciples (systems/lowerRealms.ts).
  // A disciple of your own guarding the ward (roadmap stage 59, systems/quietRealms.ts).
  return (gateStrength(hallLevel(state, 'guardianFormation'), guards) * (1 + abilityValue(state, 'formation') / 100) + allyHelp(state) + outerWorth(state) * OUTER_GATE_SHARE) * wardMult(state);
}

/** What each point of the outer disciples' worth adds to the gate. */
export const OUTER_GATE_SHARE = 0.5;

/** The share of raids on your gate sent down from the Upper Lands once you have come up, and how much harder they hit (and how much more they drop). */
export const UPPER_RAID_SHARE = 0.3;
export const UPPER_RAID_MULT = 1.35;

/** A raid sets out: who sent it, how hard it will hit, and how many come. */
/** A raid setting out, or null when nobody is left to send one (every old sect your ally, the Upper Lands still shut). */
export function rollRaid(s: GameState): IncomingRaid | null {
  const sect = s.ownSect;
  // From the Upper Lands too, once you have come up (O_foR_LiL_olD): fewer, and harder, and richer.
  const above = s.player.realm >= UPPER_OPENS;
  const pickUpper = () => UPPER_SECTS[randInt(s.rng, 0, UPPER_SECTS.length - 1)];
  let upper = above && chance(s.rng, UPPER_RAID_SHARE);
  let from = upper ? pickUpper() : raidingSect(s, s.rng);
  if (!from) {
    if (!above) return null;
    upper = true;
    from = pickUpper();
  }
  const attack = raidPower(sect.reputation) * (1 - RAID_SWING + nextFloat(s.rng) * RAID_SWING * 2) * (upper ? UPPER_RAID_MULT : 1);
  return {
    from: from.name,
    leader: anElderOf(s.rng, from.id)?.id ?? null,
    attack,
    party: raidParty(sect.reputation),
    realm: s.player.realm,
    dueAt: s.time.worldSec + RAID_WARNING_DAYS * DAY_REAL_SEC,
    endsAt: null,
    cut: [],
  };
}

/** What is left of a raid to break the gate: a share off it for every raider cut down. */
export function raidLeft(raid: IncomingRaid): number {
  return raid.attack * Math.max(0, 1 - raid.cut.length / raid.party);
}

/** The raid on the road meets the gate now, with you or without you, and is over. */
export function settleRaid(ctx: GameContext, now: number): void {
  const raid = ctx.state.ownSect.raid;
  if (!raid) return;
  ctx.state.ownSect.raid = null;
  resolveRaid(ctx, now, raid);
  ctx.invalidate();
}

function resolveRaid(ctx: GameContext, now: number, raid: IncomingRaid): void {
  const s = ctx.state;
  const sect = s.ownSect;
  const defence = sectDefence(s);
  const attack = raidLeft(raid);
  const met = raid.endsAt !== null;
  const cut = raid.cut.length;
  const day = dayIndex(s);
  const from = { from: raid.from };
  const yours = met ? `You meet the ${raid.from}'s raiders at the gate and cut down ${cut === raid.party ? 'every one of them' : `${cut} of ${raid.party}`}. ` : '';

  if (defence >= attack) {
    sect.raidsWon++;
    // Holding the gate together is what a sect is for. It wins back some of what a lost raid costs,
    // and more when they saw their sect master at it.
    const loyalty = met ? RAID_HELD_IN_PERSON_LOYALTY : RAID_HELD_LOYALTY;
    for (const d of sect.disciples) {
      d.loyalty = Math.min(100, d.loyalty + loyalty);
      // Those who were there remember it: everyone who saw you at the gate, or the guards who held it.
      if (d.away) continue;
      if (met) noteMoment(d, day, MOMENTS.sawYou, from);
      else if (d.duty === 'guarding') noteMoment(d, day, MOMENTS.heldGate, from);
    }
    const spoils = Math.round(raid.attack * 6);
    sect.pending.stones += spoils;
    const text = met
      ? `${yours}${cut === raid.party ? '' : 'The guards turn back the rest. '}The sect takes ${amount(spoils)} spirit stones from what they dropped.`
      : `A raiding party is turned back at the gate. The sect takes ${amount(spoils)} spirit stones from what they dropped.`;
    sect.lastRaid = { at: now, won: true, text };
    noteMissed(s, `${sect.name} turned back a raid while you were sealed in.`);
    sectLog(ctx, text);
    ctx.log(`🛡️ ${sect.name} repels a raid.`, 'success');
  } else {
    sect.raidsLost++;
    const lostStones = Math.min(sect.pending.stones, Math.round(attack * 8));
    sect.pending.stones -= lostStones;
    // A bad raid can cost you a disciple, and shakes everyone else.
    // Only somebody who was there: not one away on an errand or at home.
    let lostName = '';
    const here = sect.disciples.filter((d) => !d.away);
    if (here.length > 0 && chance(s.rng, 0.45)) {
      const lost = here[randInt(s.rng, 0, here.length - 1)];
      lostName = lost.name;
      sect.disciples = sect.disciples.filter((d) => d !== lost);
      forget(s, lost.uid);
    }
    for (const d of sect.disciples) {
      d.loyalty = Math.max(0, d.loyalty - 8);
      if (!d.away) noteMoment(d, day, MOMENTS.gateBroke, from);
    }
    const text =
      `${met ? `${yours}The rest break through. ` : 'The gate is broken. '}${amount(lostStones)} spirit stones are carried off` +
      (lostName ? `, and ${lostName} does not survive the night.` : '.');
    sect.lastRaid = { at: now, won: false, text };
    noteMissed(s, `${sect.name} was raided while you were sealed in.`);
    sectLog(ctx, text);
    ctx.log(`⚔️ ${sect.name} is raided.`, 'danger');
  }
}

/** Called from the main tick. Sect life runs on the in-game calendar, so it works offline too. */
export function tickOwnSect(ctx: GameContext, now: number): void {
  const s = ctx.state;
  if (!s.ownSect.founded) return;
  // Sent on by itself where the sect master has asked for it. What waits has no limit and loses
  // nothing by waiting, so pressing Collect decided nothing (docs/PHASE3-PLAN-2026-11-29.md).
  if (s.ownSect.autoCollect) collectPending(ctx);
  const today = dayIndex(s);
  // A save from before the sect existed starts counting from now, not from the world's first day.
  // Day 0 is a real day, so the sentinel is -1 rather than 0.
  // A raid on the road reaches the gate when it is due; one met in person ends when its time is up.
  const raid = s.ownSect.raid;
  if (raid && s.time.worldSec >= (raid.endsAt ?? raid.dueAt)) settleRaid(ctx, now);
  if (s.ownSect.incomeDay < 0 || s.ownSect.incomeDay > today) {
    s.ownSect.incomeDay = today;
    return;
  }
  let owed = today - s.ownSect.incomeDay;
  if (owed <= 0) return;
  if (owed > MAX_CATCHUP_DAYS) owed = MAX_CATCHUP_DAYS;
  for (let i = 0; i < owed; i++) runDay(ctx, now, today - owed + 1 + i, i === owed - 1);
  s.ownSect.incomeDay = today;
  ctx.invalidate();
}
