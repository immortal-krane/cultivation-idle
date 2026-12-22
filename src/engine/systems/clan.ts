import { childPurity, childTrait } from './bodyRoad';
import {
  BANDIT_CHANCE_PER_DANGER,
  BANDIT_TAKE,
  CARAVAN_CITY_BONUS,
  CARAVAN_DAYS_PER_ROAD,
  CARAVAN_HELD_BONUS,
  CARAVAN_PROFIT_PER_ROAD,
  CARAVAN_SIZES,
  CARAVANS_BASE,
  CARAVANS_MAX,
  CHILD_BOND_LEVEL,
  CHILD_LESSON,
  CHILD_LESSON_CLOSENESS,
  CHILD_MONTHS,
  CHILD_REALMS_PER_YEAR,
  CHILD_TIME_CLOSENESS,
  CHILD_YEARS_APART,
  CLAN_FOUND_WAGERS,
  CLAN_MOVE_WAGERS,
  CLAN_TIERS,
  clanPrestige,
  CULTIVATE_AGE,
  CULTIVATING_DUTY_MULT,
  ESCORT_BANDIT_MULT,
  FAMILY_AT_SIDE,
  GARRISON_CAPTAIN_EDGE,
  GARRISON_COMMANDER_EDGE,
  GARRISON_GUARD_EDGE,
  GROWN_AGE,
  HOLD_BASE,
  HOLD_PER_GUARD,
  MAX_CHILDREN,
  RETAKE_CHANCE,
  ROOT_ORDER,
  TOWN_BUY_SECT_MULT,
  TOWN_BUY_WAGERS,
  TOWN_RENT_WAGERS,
  TOWN_TRIBUTE,
  type CaravanSize,
  type ChildDuty,
} from '../../data/clan';
import { ITEMS } from '../../data/items';
import { REGION_MAP_BY_ID } from '../../data/map';
import { DISCIPLE_GIVEN } from '../../data/ownSect';
import { realmTitle } from '../../data/realms';
import { RIVAL_BY_ID } from '../../data/rivals';
import { ROOT_GRADES, VARIANT_BASE } from '../../data/roots';
import { SECT_BY_ID } from '../../data/sects';
import { SETTLEMENTS, type SettlementDef } from '../../data/settlements';
import { wagerFor } from '../../data/stele';
import { DAY_REAL_SEC, DAYS_PER_MONTH, DAYS_PER_YEAR, MONTHS_PER_YEAR } from '../../data/time';
import type { BaseElement, BonusLayer, Modifier, RootGrade } from '../../data/types';
import { chance, nextFloat, randInt } from '../rng';
import { addStat, type CaravanState, type ChildState, type GameContext, type GameState, earnStones, spendStones } from '../state';
import { bondLevel, companionDef, partnerDef } from './companions';
import { relationOf } from './diplomacy';
import { removeItem } from './inventory';
import { effectiveLuck } from './luck';
import { CHILD_GIFT_YEARS, GIFT_WARMTH, isNurturing, nurtureStep } from './nurture';
import { roadsBetween } from './map';
import { playerDuelStats, playerProgress, rivalStatsAt, simulateDuel, type DuelStats } from './rivals';
import { enemySect } from './sectWar';
import { localDateKey } from './time';
import { amount } from '../numText';

// The family, the clan, its trading house and the towns it takes (data/clan.ts).

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

// ── Children ─────────────────────────────────────────────

/** A child's age in years of the world. */
export function ageOf(state: GameState, c: ChildState): number {
  return Math.max(0, (today(state) - c.bornDay) / DAYS_PER_YEAR);
}

export function isGrown(state: GameState, c: ChildState): boolean {
  return ageOf(state, c) >= GROWN_AGE;
}

export function grownChildren(state: GameState): ChildState[] {
  return state.clan.children.filter((c) => isGrown(state, c));
}

/** Why you and your companion cannot decide on a child now, or null. */
export function childBlocker(state: GameState): string | null {
  const partner = partnerDef(state);
  if (!partner) return 'Only with a Dao companion.';
  if (bondLevel(state) < CHILD_BOND_LEVEL) return `Your bond must reach level ${CHILD_BOND_LEVEL} first.`;
  if (state.clan.expecting) return 'A child is already on the way.';
  if (state.clan.children.length >= MAX_CHILDREN) return `A family of ${MAX_CHILDREN} is as many as one life can raise.`;
  const since = today(state) - state.clan.lastBirthDay;
  if (state.clan.lastBirthDay >= 0 && since < CHILD_YEARS_APART * DAYS_PER_YEAR) {
    const wait = Math.ceil((CHILD_YEARS_APART * DAYS_PER_YEAR - since) / DAYS_PER_MONTH);
    return `Your youngest is still small. In ${wait} more month${wait === 1 ? '' : 's'}.`;
  }
  return null;
}

/** You and your companion decide to raise a child; they arrive CHILD_MONTHS later. */
export function decideOnChild(ctx: GameContext): boolean {
  const s = ctx.state;
  if (childBlocker(s)) return false;
  const partner = partnerDef(s)!;
  s.clan.expecting = { dueDay: today(s) + CHILD_MONTHS * DAYS_PER_MONTH, partner: partner.id };
  ctx.log(`👪 You and ${partner.name} decide to raise a child together. In ${CHILD_MONTHS} months, they will be here.`, 'success');
  ctx.invalidate();
  return true;
}

/** A child's root, drawn from both parents': most often between theirs, now and then above or below. */
function childRoot(ctx: GameContext, mine: RootGrade, theirs: RootGrade): RootGrade {
  const a = ROOT_ORDER.indexOf(mine);
  const b = ROOT_ORDER.indexOf(theirs);
  const luck = effectiveLuck(ctx.state, ctx.mods());
  const roll = nextFloat(ctx.state.rng) + (luck - 50) / 400;
  const base = Math.round((a + b) / 2);
  const step = roll > 0.92 ? 1 : roll < 0.12 ? -1 : 0;
  return ROOT_ORDER[Math.max(0, Math.min(ROOT_ORDER.length - 1, base + step))];
}

/** How many elements a root of this grade has (data/roots.ts), heavenly and variant one. */
const ELEMENTS_BY_GRADE: Record<RootGrade, number> = { heavenly: 1, variant: 1, earth: 2, human: 3, mixed: 4, pseudo: 5 };
const ALL_ELEMENTS: BaseElement[] = ['metal', 'wood', 'water', 'fire', 'earth'];

function childElements(ctx: GameContext, grade: RootGrade, partnerElement: BaseElement | null): BaseElement[] {
  const s = ctx.state;
  // The parents' elements first, then the rest, so a child carries what their parents do.
  // A variant of yours is carried as its base: a lightning root passes on metal.
  const base = (e: string): BaseElement => (VARIANT_BASE as Record<string, BaseElement>)[e] ?? (e as BaseElement);
  const parents = [...s.player.root.elements.map((e) => base(e.element)), ...(partnerElement ? [partnerElement] : [])];
  // A variant root is a mutated metal, water or wood (data/roots.ts, VARIANT_BASE): one of the
  // parents' if they carry one, else whichever.
  if (grade === 'variant') {
    const can = Object.values(VARIANT_BASE) as BaseElement[];
    const variantBases = new Set(can);
    const theirs = parents.filter((e) => variantBases.has(e));
    const from = theirs.length ? theirs : can;
    return [from[randInt(s.rng, 0, from.length - 1)]];
  }
  const pool = [...new Set([...parents, ...ALL_ELEMENTS])] as BaseElement[];
  const out: BaseElement[] = [];
  const want = ELEMENTS_BY_GRADE[grade];
  const theirs = new Set(parents);
  for (const [i, e] of pool.entries()) {
    if (out.length >= want) break;
    if (theirs.has(e) || out.length + (pool.length - i) <= want || chance(s.rng, 0.5)) out.push(e);
  }
  return out;
}

/** The surname a child takes: the first word of your name. */
export function familyName(state: GameState): string {
  const first = (state.player.name || 'Your').trim().split(/\s+/)[0];
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/** A child arrives, when their day comes. */
function arrive(ctx: GameContext): void {
  const s = ctx.state;
  const due = s.clan.expecting;
  if (!due || today(s) < due.dueDay) return;
  // The parent recorded when the child was conceived, not whoever is your companion now (review F28).
  const partner = companionDef(due.partner) ?? null;
  const partnerRoot = partner?.root ?? s.player.root.grade;
  const grade = childRoot(ctx, s.player.root.grade, partnerRoot);
  const gender = chance(s.rng, 0.5) ? 'male' : 'female';
  const given = DISCIPLE_GIVEN[randInt(s.rng, 0, DISCIPLE_GIVEN.length - 1)];
  const child: ChildState = {
    uid: s.clan.nextUid++,
    name: `${familyName(s)} ${given}`,
    gender,
    grade,
    elements: childElements(ctx, grade, partner?.element ?? null),
    bornDay: due.dueDay,
    realm: 0,
    progress: 0,
    closeness: 20,
    duty: 'cultivate',
    guardTown: null,
    lessonDate: null,
    timeDate: null,
    named: false,
  };
  // A bloodline's trait, carried from birth now and then (data/bodyRoad.ts).
  const trait = childTrait(s, nextFloat(s.rng));
  if (trait) {
    child.trait = trait;
    child.traitPurity = childPurity(s);
  }
  s.clan.children.push(child);
  s.clan.expecting = null;
  s.clan.lastBirthDay = due.dueDay;
  addStat(s, 'childrenBorn');
  const root = ROOT_GRADES[grade].name;
  ctx.log(`👶 Your ${gender === 'male' ? 'son' : 'daughter'} is born, with ${/^[AEIOU]/.test(root) ? 'an' : 'a'} ${root}. Give them a name on the Clan page.`, 'realm');
  ctx.invalidate();
}

/** Name a child (once, at birth; later only if the name was never chosen). */
export function nameChild(ctx: GameContext, uid: number, name: string): boolean {
  const c = ctx.state.clan.children.find((x) => x.uid === uid);
  const clean = name.replace(/\s+/g, ' ').trim().slice(0, 24);
  if (!c || c.named || !clean) return false;
  c.name = clean;
  c.named = true;
  ctx.invalidate();
  return true;
}

/** The highest realm a child can reach while you live: one below yours. */
export function childCeiling(state: GameState): number {
  return Math.max(0, state.player.realm - 1);
}

function grow(ctx: GameContext, c: ChildState, amount: number): void {
  const s = ctx.state;
  c.progress += amount;
  const ceiling = childCeiling(s);
  while (c.progress >= 1 && c.realm < ceiling) {
    c.progress -= 1;
    c.realm++;
    ctx.log(`👪 ${c.name} breaks through to ${realmTitle(c.realm)}.`, 'success');
  }
  if (c.realm >= ceiling) c.progress = Math.min(c.progress, 0.999);
}

/** A child's own speed: realms a day, by root, age and duty. */
export function childPace(state: GameState, c: ChildState): number {
  if (ageOf(state, c) < CULTIVATE_AGE) return 0;
  const duty = isGrown(state, c) && c.duty === 'cultivate' ? CULTIVATING_DUTY_MULT : 1;
  return (CHILD_REALMS_PER_YEAR * ROOT_GRADES[c.grade].mult * duty) / DAYS_PER_YEAR;
}

/** Why you cannot teach this child today, or null. */
export function lessonBlocker(state: GameState, uid: number, now: number): string | null {
  const c = state.clan.children.find((x) => x.uid === uid);
  if (!c) return 'Gone.';
  if (ageOf(state, c) < CULTIVATE_AGE) return `Too young to cultivate. From ${CULTIVATE_AGE}.`;
  if (c.lessonDate === localDateKey(now)) return 'Taught today.';
  if (c.realm >= childCeiling(state) && c.progress >= 0.999) return 'They have gone as far as you can take them for now.';
  return null;
}

/** Teach a child: a step on their road, once a day. */
export function teachChild(ctx: GameContext, uid: number, now: number): boolean {
  const s = ctx.state;
  if (lessonBlocker(s, uid, now)) return false;
  const c = s.clan.children.find((x) => x.uid === uid)!;
  c.lessonDate = localDateKey(now);
  c.closeness = Math.min(100, c.closeness + CHILD_LESSON_CLOSENESS);
  grow(ctx, c, CHILD_LESSON * ROOT_GRADES[c.grade].mult);
  ctx.log(`👪 You sit ${c.name} down and go through it with them.`, 'info');
  ctx.invalidate();
  return true;
}

/** Why this child cannot be given a gift now, or null. */
export function childGiftBlocker(state: GameState, uid: number, itemId: string, now: number): string | null {
  const c = state.clan.children.find((x) => x.uid === uid);
  if (!c) return 'Gone.';
  if (c.giftDate === localDateKey(now)) return 'They have had a gift from you today.';
  if (!isNurturing(itemId) || (state.bank[itemId] ?? 0) <= 0) return 'Choose something to give.';
  return null;
}

/**
 * Give a child a pill, a Dao catalyst or a scroll, once a day: closeness, a step on their road once
 * they are old enough, and, until they are grown, a year of growing (O_foR_LiL_olD).
 */
export function giveToChild(ctx: GameContext, uid: number, itemId: string, now: number): boolean {
  const s = ctx.state;
  if (childGiftBlocker(s, uid, itemId, now)) return false;
  const c = s.clan.children.find((x) => x.uid === uid)!;
  removeItem(s, itemId, 1);
  c.giftDate = localDateKey(now);
  c.closeness = Math.min(100, c.closeness + GIFT_WARMTH);
  if (!isGrown(s, c)) c.bornDay -= CHILD_GIFT_YEARS * DAYS_PER_YEAR;
  if (ageOf(s, c) >= CULTIVATE_AGE) grow(ctx, c, nurtureStep(itemId, c.realm));
  ctx.log(`👪 You give ${c.name} ${ITEMS[itemId].name}.`, 'info');
  ctx.invalidate();
  return true;
}

/** An afternoon with a child, once a day: closeness. */
export function spendTimeWithChild(ctx: GameContext, uid: number, now: number): boolean {
  const s = ctx.state;
  const c = s.clan.children.find((x) => x.uid === uid);
  if (!c || c.timeDate === localDateKey(now)) return false;
  c.timeDate = localDateKey(now);
  c.closeness = Math.min(100, c.closeness + CHILD_TIME_CLOSENESS);
  ctx.log(`👪 An afternoon with ${c.name}. ${ageOf(s, c) < CULTIVATE_AGE ? 'They show you everything they found today.' : 'They tell you what they have been working on.'}`, 'info');
  ctx.invalidate();
  return true;
}

/** Why a grown child cannot take this duty, or null. */
export function dutyBlocker(state: GameState, uid: number, duty: ChildDuty, townId: string | null): string | null {
  const c = state.clan.children.find((x) => x.uid === uid);
  if (!c) return 'Gone.';
  if (!isGrown(state, c)) return `A child takes a duty when grown, at ${GROWN_AGE}.`;
  if (c.duty === 'escort') return 'Away with a caravan.';
  if (duty === 'escort') return 'Escorts are chosen when a caravan leaves.';
  if (duty === 'overseer' && !state.clan.founded) return 'Found your clan first.';
  if (duty === 'overseer' && state.clan.children.some((x) => x.uid !== uid && x.duty === 'overseer')) return 'One child runs the trading house already.';
  if (duty === 'guard' && !state.clan.towns.some((t) => t.id === townId)) return 'The clan does not hold that town.';
  return null;
}

export function setChildDuty(ctx: GameContext, uid: number, duty: ChildDuty, townId: string | null = null): boolean {
  if (dutyBlocker(ctx.state, uid, duty, townId)) return false;
  const c = ctx.state.clan.children.find((x) => x.uid === uid)!;
  c.duty = duty;
  c.guardTown = duty === 'guard' ? townId : null;
  ctx.invalidate();
  return true;
}

// ── The clan ─────────────────────────────────────────────

export { clanPrestige };

export function clanTier(state: GameState): (typeof CLAN_TIERS)[number] {
  const p = clanPrestige(state);
  return CLAN_TIERS.findLast((t) => p >= t.prestige) ?? CLAN_TIERS[0];
}

/** The clan's tier as a number, 0 for a household. */
export function clanTierIndex(state: GameState): number {
  return CLAN_TIERS.indexOf(clanTier(state));
}

/**
 * What a clan leaves to the next life (the roadmap's clan extras): the next life is born into it, and
 * the blood of a clan that grew great runs a little stronger, a step for each tier the last life
 * raised it to: luck and cultivation, up to CLAN_LINE_MAX steps.
 */
export const CLAN_LINE_MAX = 4;
export const CLAN_LINE_LUCK = 1;
export const CLAN_LINE_CULTIVATION_PCT = 1;

export function clanLineModifiers(state: GameState): Modifier[] {
  const line = state.legacy.clanLine;
  if (!line || !state.clan.founded || state.clan.name !== line.name) return [];
  const steps = Math.min(CLAN_LINE_MAX, line.tier);
  return steps > 0 ? [{ key: 'luckFlat', value: steps * CLAN_LINE_LUCK }, { key: 'cultivationPct', value: steps * CLAN_LINE_CULTIVATION_PCT }] : [];
}

/** What the clan's standing gives you, as a bonus source. */
export function clanSources(state: GameState): { source: string; modifiers: Modifier[]; layer?: BonusLayer }[] {
  if (!state.clan.founded) return [];
  const t = clanTier(state);
  // The clan's standing is a layer of its own (the progression rework): a clan of the age's +6%
  // cultivation was 0.3% on a late cultivator's pile. The line through lives stays in the pile,
  // priced on its own (docs/PROGRESSION_REWORK.md).
  const out: { source: string; modifiers: Modifier[]; layer?: BonusLayer }[] = t.modifiers.length ? [{ source: `${state.clan.name} (${t.name.toLowerCase()})`, modifiers: t.modifiers, layer: 'clan' }] : [];
  const line = clanLineModifiers(state);
  if (line.length) out.push({ source: `Born of the ${state.clan.name}`, modifiers: line });
  return out;
}

export function foundCost(state: GameState): number {
  return Math.round(wagerFor(state.player.realm) * CLAN_FOUND_WAGERS);
}

export function moveCost(state: GameState): number {
  return Math.round(wagerFor(state.player.realm) * CLAN_MOVE_WAGERS);
}

export function foundBlocker(state: GameState, townId: string): string | null {
  if (state.clan.founded) return 'Your clan stands already.';
  if (!state.clan.children.length) return 'A clan begins with a child of your blood.';
  if (!SETTLEMENTS.some((t) => t.id === townId)) return 'Choose a town for its seat.';
  if (state.spiritStones < foundCost(state)) return `A seat costs ${amount(foundCost(state))} spirit stones.`;
  return null;
}

/** Found the clan, seated in a town. */
export function foundClan(ctx: GameContext, townId: string, name: string): boolean {
  const s = ctx.state;
  if (foundBlocker(s, townId)) return false;
  spendStones(s, foundCost(s), 'Clan');
  const clean = name.replace(/\s+/g, ' ').trim().slice(0, 28) || `${familyName(s)} Clan`;
  s.clan.founded = true;
  s.clan.name = clean;
  s.clan.seat = townId;
  s.clan.foundedDay = today(s);
  addStat(s, 'clansFounded');
  ctx.log(`🏮 The ${clean} takes a seat in ${townOf(townId).name}, and its trading house opens its doors.`, 'realm');
  ctx.invalidate();
  return true;
}

export function moveSeat(ctx: GameContext, townId: string): boolean {
  const s = ctx.state;
  if (!s.clan.founded || s.clan.seat === townId || !SETTLEMENTS.some((t) => t.id === townId) || s.spiritStones < moveCost(s)) return false;
  if (s.clan.caravans.length) return false;
  spendStones(s, moveCost(s), 'Clan');
  s.clan.seat = townId;
  ctx.log(`🏮 The ${s.clan.name} moves its seat to ${townOf(townId).name}.`, 'info');
  ctx.invalidate();
  return true;
}

export function townOf(id: string): SettlementDef {
  return SETTLEMENTS.find((t) => t.id === id)!;
}

// ── The trading house ────────────────────────────────────

export function caravanSlots(state: GameState): number {
  return Math.min(CARAVANS_MAX, CARAVANS_BASE + state.clan.towns.length + (state.clan.leases ?? []).length);
}

/** The roads between the seat and a market. */
function roadsTo(state: GameState, townId: string): number {
  const seat = state.clan.seat ? townOf(state.clan.seat) : null;
  return seat ? roadsBetween(seat.regionId, townOf(townId).regionId) : Infinity;
}

const holds = (state: GameState, townId: string | null) => !!townId && state.clan.towns.some((t) => t.id === townId);

/** What a caravan to a town would do: days away, profit share and the chance of bandits. */
export function caravanTerms(state: GameState, townId: string, escort: boolean): { days: number; profit: number; bandits: number } {
  const roads = roadsTo(state, townId);
  const town = townOf(townId);
  const held = holds(state, townId) || holds(state, state.clan.seat);
  const profit = roads * CARAVAN_PROFIT_PER_ROAD + (town.tier === 'city' ? CARAVAN_CITY_BONUS : 0) + (held ? CARAVAN_HELD_BONUS : 0);
  const danger = REGION_MAP_BY_ID[town.regionId]?.danger ?? 1;
  const bandits = Math.min(0.9, danger * BANDIT_CHANCE_PER_DANGER * (escort ? ESCORT_BANDIT_MULT : 1));
  return { days: roads * CARAVAN_DAYS_PER_ROAD * 2, profit, bandits };
}

export function caravanStake(state: GameState, size: CaravanSize): number {
  const def = CARAVAN_SIZES.find((x) => x.id === size) ?? CARAVAN_SIZES[0];
  return Math.round(wagerFor(state.player.realm) * def.wagers);
}

export function caravanBlocker(state: GameState, townId: string, size: CaravanSize, escortUid: number | null): string | null {
  if (!state.clan.founded) return 'Found your clan first.';
  if (state.clan.caravans.length >= caravanSlots(state)) return 'Every caravan the house runs is on the road.';
  if (townId === state.clan.seat) return 'That is home.';
  if (!SETTLEMENTS.some((t) => t.id === townId) || !Number.isFinite(roadsTo(state, townId))) return 'No road goes there.';
  if (state.spiritStones < caravanStake(state, size)) return `It carries ${amount(caravanStake(state, size))} spirit stones of goods.`;
  if (escortUid !== null) {
    const c = state.clan.children.find((x) => x.uid === escortUid);
    if (!c || !isGrown(state, c)) return 'Only a grown child can ride as escort.';
    if (c.duty === 'escort') return `${c.name} is already on the road.`;
    if (c.duty === 'overseer') return `${c.name} is running the trading house.`;
  }
  return null;
}

/** The grown child who runs the trading house, if one does: only then do caravans go again by themselves. */
export function overseerOf(state: GameState): ChildState | null {
  return state.clan.children.find((c) => c.duty === 'overseer' && isGrown(state, c)) ?? null;
}

/** Whether a caravan sets out again when it comes home. */
export function setCaravanAgain(ctx: GameContext, id: number, on: boolean): boolean {
  const cv = ctx.state.clan.caravans.find((x) => x.id === id);
  if (!cv || (on && !overseerOf(ctx.state))) return false;
  cv.again = on;
  return true;
}

/** Send a caravan of goods to a town's market; with `again`, it goes back out each time it comes home. */
export function sendCaravan(ctx: GameContext, townId: string, size: CaravanSize, escortUid: number | null, again = false, day = today(ctx.state)): boolean {
  const s = ctx.state;
  if (caravanBlocker(s, townId, size, escortUid)) return false;
  const stake = caravanStake(s, size);
  const terms = caravanTerms(s, townId, escortUid !== null);
  spendStones(s, stake, 'Clan');
  if (escortUid !== null) {
    const c = s.clan.children.find((x) => x.uid === escortUid)!;
    c.duty = 'escort';
    c.guardTown = null;
  }
  const caravan: CaravanState = { id: s.clan.nextCaravan++, to: townId, stake, size, back: day + terms.days, escort: escortUid };
  if (again && overseerOf(s)) caravan.again = true;
  s.clan.caravans.push(caravan);
  ctx.log(`🐫 A caravan of the ${s.clan.name} sets out for ${townOf(townId).name}: back in ${terms.days} days.`, 'info');
  ctx.invalidate();
  return true;
}

/** A caravan comes home: its goods sold, unless bandits met it on the road. */
function caravanHome(ctx: GameContext, cv: CaravanState): void {
  const s = ctx.state;
  const escort = cv.escort !== null ? s.clan.children.find((x) => x.uid === cv.escort) : undefined;
  const terms = caravanTerms(s, cv.to, !!escort);
  const town = townOf(cv.to);
  let back = Math.round(cv.stake * (1 + terms.profit));
  let text: string;
  if (chance(s.rng, terms.bandits)) {
    back = Math.round(cv.stake * (1 - BANDIT_TAKE));
    text = `🐫 Bandits caught the caravan on the road to ${town.name}${escort ? `, and ${escort.name} saved what could be saved` : ''}. It comes home with ${amount(back)} spirit stones.`;
  } else {
    s.clan.caravansHome++;
    addStat(s, 'caravansHome');
    text = `🐫 The caravan is home from ${town.name}, its goods sold: ${amount(back)} spirit stones.`;
  }
  earnStones(s, back, 'Clan');
  if (escort) escort.duty = 'cultivate';
  ctx.log(text, back >= cv.stake ? 'loot' : 'warning');
}

/** A caravan told to go again, just home: the overseer loads it for the same town, or says why not. */
function goAgain(ctx: GameContext, cv: CaravanState, day: number): void {
  const s = ctx.state;
  const town = townOf(cv.to).name;
  if (!overseerOf(s)) return ctx.log(`🐫 Nobody runs the trading house now, so the caravan to ${town} stays home.`, 'warning');
  // An escort who died or left is not waited for.
  const rider = cv.escort !== null && s.clan.children.some((c) => c.uid === cv.escort && isGrown(s, c) && c.duty === 'cultivate') ? cv.escort : null;
  const why = caravanBlocker(s, cv.to, cv.size, rider);
  if (why) return ctx.log(`🐫 The caravan to ${town} does not go again. ${why}`, 'warning');
  sendCaravan(ctx, cv.to, cv.size, rider, true, day);
}

// ── Towns from the sects ─────────────────────────────────

/** What a town costs to buy for good: dearer from a sect that holds its ground. */
export function townBuyPrice(state: GameState, townId: string): number {
  const t = townOf(townId);
  return Math.round(wagerFor(state.player.realm) * TOWN_BUY_WAGERS[t.tier] * (townHolder(townId) ? TOWN_BUY_SECT_MULT : 1));
}

/** What a month's lease on a town costs. */
export function townRentPrice(state: GameState, townId: string): number {
  return Math.round(wagerFor(state.player.realm) * TOWN_RENT_WAGERS[townOf(townId).tier]);
}

/** Why this town cannot be bought or rented now, or null. */
export function townDealBlocker(state: GameState, townId: string, deal: 'buy' | 'rent'): string | null {
  if (!state.clan.founded) return 'Found your clan first.';
  if (holds(state, townId)) return 'The clan holds it already.';
  if (deal === 'rent' && (state.clan.leases ?? []).some((l) => l.id === townId)) return 'You rent it already.';
  if (state.player.realm < (REGION_MAP_BY_ID[townOf(townId).regionId]?.realmReq ?? 0)) return 'Nobody there will deal with one of your realm.';
  const price = deal === 'buy' ? townBuyPrice(state, townId) : townRentPrice(state, townId);
  if (state.spiritStones < price) return `Needs ${amount(price)} spirit stones.`;
  return null;
}

/** Buy a town for good: it pays, runs a caravan and adds prestige, and no sect comes for it. */
export function buyTown(ctx: GameContext, townId: string): boolean {
  const s = ctx.state;
  if (townDealBlocker(s, townId, 'buy')) return false;
  spendStones(s, townBuyPrice(s, townId), 'Clan');
  s.clan.leases = (s.clan.leases ?? []).filter((l) => l.id !== townId);
  s.clan.towns.push({ id: townId, takenDay: today(s), bought: true });
  ctx.log(`🏮 The ${s.clan.name} buys ${townOf(townId).name} outright, deeds and all.`, 'success');
  ctx.invalidate();
  return true;
}

/** Rent a town for a month: its tribute and a caravan's road, renewed by renting it again. */
export function rentTown(ctx: GameContext, townId: string): boolean {
  const s = ctx.state;
  if (townDealBlocker(s, townId, 'rent')) return false;
  spendStones(s, townRentPrice(s, townId), 'Clan');
  s.clan.leases = [...(s.clan.leases ?? []), { id: townId, untilDay: today(s) + DAYS_PER_MONTH }];
  ctx.log(`🏮 The ${s.clan.name} takes a month's lease on ${townOf(townId).name}.`, 'info');
  ctx.invalidate();
  return true;
}

/** The sect that holds a town's ground, if any (data/map.ts). */
export function townHolder(townId: string): string | null {
  return REGION_MAP_BY_ID[townOf(townId).regionId]?.heldBy ?? null;
}

/**
 * Whether the sect a clan town was taken from still comes to take it back. A sect that has submitted
 * to yours, or is allied with it, does not: it already answers to you (Altemus, 2026-12-04).
 */
export function comesToRetake(state: GameState, sectId: string): boolean {
  if (!state.ownSect.founded) return true;
  return !(state.ownSect.submitted ?? []).includes(sectId) && relationOf(state, sectId).pact !== 'ally';
}

/** Whether you are at war with a sect: your own sect's war with them, or your sect's war this week. */
export function atWarWith(state: GameState, sectId: string, now: number): boolean {
  if (state.ownSect.founded && relationOf(state, sectId).pact === 'war') return true;
  return enemySect(state, now)?.id === sectId;
}

/** The towns the sects hold that are yours to take now. */
export function contestableTowns(state: GameState, now: number): SettlementDef[] {
  return SETTLEMENTS.filter((t) => {
    const holder = townHolder(t.id);
    return holder && !holds(state, t.id) && atWarWith(state, holder, now);
  });
}

/** The garrison of a sect's town: two guards behind you, and a commander a little past. */
export function garrison(state: GameState, townId: string): { title: string; stats: DuelStats }[] {
  const holder = townHolder(townId)!;
  // Measured against the slab's plain middle, as the curse's caster is (systems/curse.ts): a sect's
  // champion is a genius who fights above their realm, and a garrison of them was a wall.
  const rival = RIVAL_BY_ID.moQingyu;
  const p = playerProgress(state);
  const sect = SECT_BY_ID[holder];
  return [
    { title: `A gate guard of the ${sect.name}`, stats: rivalStatsAt(p + GARRISON_GUARD_EDGE, rival, false) },
    { title: `A wall captain of the ${sect.name}`, stats: rivalStatsAt(p + GARRISON_CAPTAIN_EDGE, rival, false) },
    { title: `The ${sect.name}’s commander in ${townOf(townId).name}`, stats: rivalStatsAt(p + GARRISON_COMMANDER_EDGE, rival, false) },
  ];
}

/** You, with your grown children fighting beside you. */
export function familyDuelStats(ctx: GameContext): DuelStats {
  const me = playerDuelStats(ctx);
  const k = 1 + FAMILY_AT_SIDE * grownChildren(ctx.state).length;
  return { ...me, attack: me.attack * k, maxHp: me.maxHp * k };
}

export function contestBlocker(state: GameState, townId: string, now: number): string | null {
  if (!state.clan.founded) return 'Found your clan first.';
  const holder = townHolder(townId);
  if (!holder) return 'No sect holds it.';
  if (holds(state, townId)) return 'The clan holds it already.';
  if (!atWarWith(state, holder, now)) return `Only while you are at war with the ${SECT_BY_ID[holder].name}.`;
  if (state.clan.tryDay[townId] === today(state)) return 'You tried today. Its walls are watched now; tomorrow.';
  return null;
}

/** Storm a town's garrison: three bouts, in order. Win all three and the town is the clan's. */
export function contestTown(ctx: GameContext, townId: string, now: number): { won: boolean; bouts: { title: string; won: boolean }[] } | null {
  const s = ctx.state;
  if (contestBlocker(s, townId, now)) return null;
  s.clan.tryDay[townId] = today(s);
  const me = familyDuelStats(ctx);
  const luck = effectiveLuck(s, ctx.mods());
  const bouts: { title: string; won: boolean }[] = [];
  for (const g of garrison(s, townId)) {
    const won = simulateDuel(s.rng, me, g.stats, luck).won;
    bouts.push({ title: g.title, won });
    if (!won) break;
  }
  const won = bouts.length === 3 && bouts.every((b) => b.won);
  const town = townOf(townId);
  const sect = SECT_BY_ID[townHolder(townId)!];
  if (won) {
    s.clan.towns.push({ id: townId, takenDay: today(s) });
    // Yours now, so no longer rented: held both ways it paid its tribute twice.
    s.clan.leases = (s.clan.leases ?? []).filter((l) => l.id !== townId);
    addStat(s, 'townsTaken');
    ctx.log(`🏯 ${town.name} falls to the ${s.clan.name}. The ${sect.name}’s banners come down, and yours go up.`, 'realm');
  } else {
    ctx.log(`🏯 ${bouts[bouts.length - 1].title} throws you back from ${town.name}’s gate.`, 'warning');
  }
  ctx.invalidate();
  return { won, bouts };
}

export function townTribute(state: GameState, townId: string): number {
  return Math.round(wagerFor(state.player.realm) * TOWN_TRIBUTE[townOf(townId).tier]);
}

/** How likely a town is to hold when its old sect comes for it. */
export function holdChance(state: GameState, townId: string): number {
  const guards = state.clan.children.filter((c) => c.duty === 'guard' && c.guardTown === townId && isGrown(state, c)).length;
  return Math.min(0.95, HOLD_BASE + HOLD_PER_GUARD * guards);
}

// ── The days ─────────────────────────────────────────────

/** Each day of the world: children grow, caravans come home, towns pay, and once a month the sects come. */
export function tickClan(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.created) return;
  const now = today(s);
  if (s.clan.day < 0) {
    s.clan.day = now;
    return;
  }
  // A long absence is lived a day at a time, to a year of it.
  const from = Math.max(s.clan.day, now - DAYS_PER_YEAR);
  for (let d = from + 1; d <= now; d++) dayOf(ctx, d);
  s.clan.day = now;
}

function dayOf(ctx: GameContext, day: number): void {
  const s = ctx.state;
  if (s.clan.expecting && day >= s.clan.expecting.dueDay) arrive(ctx);
  for (const c of s.clan.children) {
    const pace = childPace(s, c);
    if (pace) grow(ctx, c, pace);
  }
  const home = s.clan.caravans.filter((x) => x.back <= day);
  for (const cv of home) caravanHome(ctx, cv);
  s.clan.caravans = s.clan.caravans.filter((x) => x.back > day);
  for (const cv of home) if (cv.again) goAgain(ctx, cv, day);
  for (const t of s.clan.towns) earnStones(s, townTribute(s, t.id), 'Clan');
  s.clan.leases ??= [];
  for (const l of s.clan.leases) earnStones(s, townTribute(s, l.id), 'Clan');
  for (const l of s.clan.leases.filter((x) => x.untilDay <= day)) ctx.log(`🏮 The lease on ${townOf(l.id).name} runs out.`, 'info');
  s.clan.leases = s.clan.leases.filter((x) => x.untilDay > day);
  const month = Math.floor(day / DAYS_PER_MONTH);
  if (month !== s.clan.retakeMonth) {
    s.clan.retakeMonth = month;
    for (const t of s.clan.towns.filter((x) => !x.bought)) {
      if (!comesToRetake(s, townHolder(t.id)!)) continue;
      if (!chance(s.rng, RETAKE_CHANCE)) continue;
      const sect = SECT_BY_ID[townHolder(t.id)!];
      if (chance(s.rng, holdChance(s, t.id))) {
        ctx.log(`🏯 The ${sect.name} comes for ${townOf(t.id).name}, and the town holds.`, 'success');
      } else {
        s.clan.towns = s.clan.towns.filter((x) => x.id !== t.id);
        for (const c of s.clan.children) if (c.guardTown === t.id) setGuardHome(c);
        ctx.log(`🏯 The ${sect.name} takes ${townOf(t.id).name} back from the ${s.clan.name}.`, 'danger');
      }
    }
  }
}

function setGuardHome(c: ChildState): void {
  c.duty = 'cultivate';
  c.guardTown = null;
}

/** A child's years, as the page says them: "3 years" or "8 months". */
export function ageText(state: GameState, c: ChildState): string {
  const years = ageOf(state, c);
  if (years >= 1) return `${Math.floor(years)} year${Math.floor(years) === 1 ? '' : 's'}`;
  const months = Math.floor(years * MONTHS_PER_YEAR);
  return months ? `${months} month${months === 1 ? '' : 's'}` : 'newborn';
}

