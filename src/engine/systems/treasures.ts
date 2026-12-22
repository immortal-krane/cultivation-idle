import { GENERATES, OVERCOMES, VARIANT_BASE } from '../../data/roots';
import { vesselTakesSlot } from './races';
import { unboundTreasureSlots } from './beyondPath';
import { coreOfRealm } from '../../data/highRealms';
import {
  DEVOURS_PER_RANK,
  SAME_ELEMENT_DEVOUR_BONUS,
  DEVOUR_POTENCY_STEP,
  devourOnlyRank,
  FINDABLE_TREASURES,
  HEAVENLY_COLLECTION,
  immortalHeldIds,
  inHeavenlyCollection,
  inImmortalCollection,
  NASCENT_RECIPE_BY_ELEMENT,
  rankingOf,
  TREASURE_BY_ID,
  devourWorth,
  lowestEdibleRank,
  potencyCap,
  treasureSlots,
  type TreasureDef,
} from '../../data/treasures';
import { ITEMS } from '../../data/items';
import { realmTitle, statGrowth } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import type { BaseElement, Element, Modifier } from '../../data/types';
import { chance, nextFloat } from '../rng';
import { addStat, type GameContext, type GameState, type TreasureInstance, spendStones, MAX_TREASURE_SLOTS } from '../state';
import { playerStats } from '../stats';
import { haveForCost, itemCount, payCost, removeItem } from './inventory';
import { hallLevel } from './ownSect';
import { senseTreasureSlots } from './sense';
import { skillLevel } from './skills';
import { amount } from '../numText';

// Heaven and Earth Treasures. See docs/SPEC.md (M9) §1.

export function treasureDef(inst: TreasureInstance): TreasureDef {
  return TREASURE_BY_ID[inst.defId];
}

export function findTreasure(state: GameState, uid: number): TreasureInstance | undefined {
  return state.treasures.owned.find((t) => t.uid === uid);
}

export function slotCount(state: GameState): number {
  // Realm sets the floor; spiritual sense is the part you can choose to grow.
  const fromRealm = treasureSlots(state.player.realm);
  const total = fromRealm + (fromRealm > 0 ? senseTreasureSlots(state) : 0);
  // The last place is only ever an Unbound Existence's, whatever their sense would allow.
  // An Awakened Artifact's vessel fills one for the life (roadmap stage 63).
  return Math.max(0, Math.min(state.treasures.attuned.length, Math.min(MAX_TREASURE_SLOTS - 1, total) + unboundTreasureSlots(state)) - vesselTakesSlot(state));
}

export function attunedTreasures(state: GameState): TreasureInstance[] {
  return state.treasures.attuned
    .slice(0, slotCount(state))
    .map((uid) => (uid === null ? undefined : findTreasure(state, uid)))
    .filter((t): t is TreasureInstance => !!t && t.subdued);
}

/**
 * Potency grows with what a treasure has devoured, so a low treasure fed well outgrows a high one
 * left alone. It grows by the worth of each meal (devour), never by the count of them: fed scraps
 * worth a tenth each, it grows a tenth as much a scrap (Laughterer, 2026-11-18).
 */
export function effectivePotency(inst: TreasureInstance): number {
  const def = treasureDef(inst);
  return Math.min(potencyCap(def), uncappedPotency(inst));
}

/** What feeding would have made it with no ceiling: shown beside the cap, so excess is visible. */
export function uncappedPotency(inst: TreasureInstance): number {
  return treasureDef(inst).potency * (1 + inst.devoured * DEVOUR_POTENCY_STEP);
}

/** How many full meals it would take to reach its cap from here, or 0 when it is there. */
export function mealsToCap(inst: TreasureInstance): number {
  const def = treasureDef(inst);
  const gap = potencyCap(def) - uncappedPotency(inst);
  return gap <= 0 ? 0 : gap / (def.potency * DEVOUR_POTENCY_STEP);
}

/**
 * How much a flat bonus has grown, from the treasure's own realm to yours: a treasure's +70 Qi
 * shield keeps the share of a realm it was worth at its own (statGrowth, data/realms.ts).
 */
export function realmGrowth(state: GameState | undefined, def: TreasureDef, key: Modifier['key']): number {
  return state ? statGrowth(key, def.realmReq, state.player.realm) : 1;
}

/** Modifiers scale with devour progress, and the flat ones with your realm. */
export function treasureModifiers(inst: TreasureInstance, state?: GameState): Modifier[] {
  const def = treasureDef(inst);
  const scale = effectivePotency(inst) / def.potency;
  return def.modifiers.map((m) => ({ key: m.key, value: Math.round(m.value * scale * realmGrowth(state, def, m.key) * 10) / 10 }));
}

/** Every attuned treasure's modifiers, for collectSources. */
export function treasureSources(state: GameState): { label: string; modifiers: Modifier[] }[] {
  return attunedTreasures(state).map((t) => ({
    label: treasureDef(t).name,
    modifiers: treasureModifiers(t, state),
  }));
}

/** The base element a spirit root element belongs to, so variants count as their parent. */
function baseOf(el: Element): BaseElement {
  return el in VARIANT_BASE ? VARIANT_BASE[el as keyof typeof VARIANT_BASE] : (el as BaseElement);
}

/**
 * Your spirit root's grip on a treasure's element. A matching element is a large bonus, an
 * element yours generates is a smaller one, and an element that overcomes yours fights back.
 */
export function affinityFactor(state: GameState, element: Element): number {
  const roots = (state.player.root?.elements ?? []).map((e) => e.element);
  if (!roots.length) return 1;
  // The treasure's own element, exactly: lightning root to lightning treasure.
  if (roots.includes(element)) return 1.6;

  const target = baseOf(element);
  const bases = roots.map(baseOf);
  if (bases.includes(target)) return 1.35;
  if (bases.some((r) => GENERATES[r] === target)) return 1.15;
  if (bases.some((r) => OVERCOMES[target] === r)) return 0.7;
  return 1;
}

export function affinityLabel(state: GameState, element: Element): string {
  const f = affinityFactor(state, element);
  if (f >= 1.6) return 'Your own element';
  if (f >= 1.35) return 'Kin to your element';
  if (f >= 1.15) return 'Your element feeds it';
  if (f < 1) return 'It overcomes your element';
  return 'No affinity';
}

/** Each treasure already attuned makes the next one harder to hold. */
/** What the treasures you have attuned take off your power to subdue another: each holds a share of your soul. */
export function burden(state: GameState): number {
  return attunedTreasures(state).reduce((sum, t) => sum + effectivePotency(t) * 0.9, 0);
}

/**
 * The most soul defence counts toward subduing. Soul defence climbs with the realm curve, millions
 * by the immortal realms, and uncapped it made every treasure submit at a glance.
 */
export function soulSubdueCap(realm: number): number {
  return 150 + realm * 25;
}

export function subduePower(state: GameState, ctx: GameContext, element: Element): number {
  const stats = playerStats(state, ctx.mods());
  const realmPower = (state.player.realm * 9 + state.player.stage) * 22;
  const raw = realmPower + state.player.daoHeart / 2 + Math.min(soulSubdueCap(state.player.realm), stats.defense.soul / 4);
  return Math.max(1, raw * affinityFactor(state, element) - burden(state));
}

export interface SubdueOdds {
  chance: number;
  power: number;
  difficulty: number;
  /** Null when it can be attempted. */
  blocked: string | null;
}

export function subdueOdds(state: GameState, ctx: GameContext, inst: TreasureInstance): SubdueOdds {
  const def = treasureDef(inst);
  const power = subduePower(state, ctx, def.element);
  const difficulty = def.difficulty;

  let blocked: string | null = null;
  if (inst.subdued) blocked = 'Already subdued.';
  else if (state.player.realm < def.realmReq) blocked = `Needs ${realmTitle(def.realmReq)}.`;

  const chance = difficulty <= 0 ? 1 : Math.min(0.95, Math.max(0.05, power / (power + difficulty)));
  return { chance, power, difficulty, blocked };
}

/**
 * Treasures Under Heaven (data/achievements.ts): mark a place of the Heavenly Ranking as held by this
 * cultivator, once, whatever the copies. Called the moment a real treasure arrives (grantTreasure) and
 * the moment one climbs into a new place (climbIfReady), so a meal that climbs twice marks both. A
 * preview works on a copy and never comes here. True when the place is new.
 */
export function recordHeavenlyTreasure(state: GameState, defId: string): boolean {
  // Treasures Under Immortal: the same, for the Immortal Ranking, in its own optional list.
  if (inImmortalCollection(defId)) {
    const held = (state.legacy.immortalTreasures ??= []);
    if (held.includes(defId)) return false;
    held.push(defId);
    return true;
  }
  if (!inHeavenlyCollection(defId)) return false;
  const seen = state.legacy.heavenlyTreasures;
  if (seen.includes(defId)) return false;
  seen.push(defId);
  return true;
}

/** How many of the twenty-four Heavenly places this cultivator has held, in any life. */
export function heavenlyCollected(state: GameState): number {
  return HEAVENLY_COLLECTION.filter((id) => state.legacy.heavenlyTreasures.includes(id)).length;
}

/** How many of the sixteen Immortal places this cultivator has held, in any life. */
export function immortalCollected(state: GameState): number {
  return immortalHeldIds(state.legacy.immortalTreasures, state.treasures.owned).length;
}

/** Grant a found treasure. Arrives wild. */
export function grantTreasure(ctx: GameContext, defId: string, now: number): TreasureInstance | null {
  const def = TREASURE_BY_ID[defId];
  if (!def) return null;
  const inst: TreasureInstance = {
    uid: ctx.state.treasures.nextUid++,
    defId,
    // Something made by hand does not need to be broken first.
    subdued: !!def.artificial,
    devourPoints: 0,
    devoured: 0,
    foundAt: now,
    temperedDay: -1,
  };
  ctx.state.treasures.owned.push(inst);
  recordHeavenlyTreasure(ctx.state, defId);
  ctx.log(`${def.icon} You have found ${def.name}${def.rank ? `, rank ${def.rank} on the ${def.tier === 'immortal' ? 'Immortal' : 'Heavenly'} Ranking` : ''}.`, 'loot');
  ctx.invalidate();
  return inst;
}

/** Pick a findable treasure suited to the player's realm. */
export function rollTreasureFor(state: GameState, roll: () => number): string | null {
  const pool = FINDABLE_TREASURES.filter(
    (t) => t.realmReq <= state.player.realm && !state.treasures.owned.some((o) => o.defId === t.id),
  );
  if (!pool.length) return null;
  // Weight toward the weaker end so the Ranking's upper reaches stay rare, and toward the ones made
  // for about your realm, so an immortal finds immortal things more often than mortal ones.
  const realm = state.player.realm;
  const weights = pool.map((t) => t.rank * (t.realmReq >= realm - 3 ? 4 : t.realmReq >= realm - 6 ? 1 : 0.25));
  const total = weights.reduce((a, b) => a + b, 0);
  let n = roll() * total;
  for (let i = 0; i < pool.length; i++) {
    n -= weights[i];
    if (n <= 0) return pool[i].id;
  }
  return pool[pool.length - 1].id;
}

export interface SubdueResult {
  success: boolean;
  text: string;
}

export function subdue(ctx: GameContext, uid: number, roll: () => number): SubdueResult | null {
  const s = ctx.state;
  const inst = findTreasure(s, uid);
  if (!inst) return null;
  const def = treasureDef(inst);
  const odds = subdueOdds(s, ctx, inst);
  if (odds.blocked) return { success: false, text: odds.blocked };

  if (roll() < odds.chance) {
    inst.subdued = true;
    ctx.log(`${def.icon} ${def.name} submits. It is yours to command.`, 'realm');
    ctx.invalidate();
    return { success: true, text: `${def.name} is subdued. Attune it to draw on its strength.` };
  }

  // Failure costs blood and calm, but never the treasure itself.
  s.treasures.failures++;
  const stats = playerStats(s, ctx.mods());
  // Whole points: vitality regenerates in fractions, and "all but one" of a fraction printed 222413.01864.
  const damage = Math.max(0, Math.round(Math.min(s.player.hp - 1, stats.maxHp * Math.min(0.5, def.potency / 160))));
  s.player.hp = Math.max(1, s.player.hp - damage);
  s.circulation.turbulence = Math.min(100, s.circulation.turbulence + Math.round(def.potency / 4));
  ctx.log(`${def.icon} ${def.name} throws you off. You lose ${damage.toLocaleString('en')} vitality.`, 'danger');
  ctx.invalidate();
  return {
    success: false,
    // What helps, said (Fish: "try again when you are stronger" did not say how).
    text: `It resists. You lose ${damage.toLocaleString('en')} vitality and your qi turns over. A higher stage, a steadier Dao heart or fewer treasures attuned would help.`,
  };
}

export function attune(ctx: GameContext, slot: number, uid: number | null): void {
  const s = ctx.state;
  if (slot < 0 || slot >= slotCount(s)) return;
  if (uid !== null) {
    const inst = findTreasure(s, uid);
    if (!inst || !inst.subdued) return;
    // A treasure cannot sit in two slots.
    const existing = s.treasures.attuned.indexOf(uid);
    if (existing >= 0) s.treasures.attuned[existing] = null;
  }
  s.treasures.attuned[slot] = uid;
  ctx.invalidate();
}

/**
 * A treasure locked against being eaten, kept beside the locked items as `treasure:<uid>` (Legion,
 * 2026-11-29: a set kept in the vault, unattuned, was one wrong press from being fed).
 */
export function treasureLocked(state: GameState, uid: number): boolean {
  return (state.locked ?? []).includes(`treasure:${uid}`);
}

/** Lock or unlock a treasure against being devoured. */
export function toggleTreasureLock(ctx: GameContext, uid: number): void {
  const s = ctx.state;
  if (!findTreasure(s, uid)) return;
  const key = `treasure:${uid}`;
  s.locked = (s.locked ?? []).includes(key) ? s.locked.filter((k) => k !== key) : [...(s.locked ?? []), key];
  ctx.invalidate();
}

export function canDevour(state: GameState, eaterUid: number, foodUid: number): string | null {
  const eater = findTreasure(state, eaterUid);
  const food = findTreasure(state, foodUid);
  if (!eater || !food) return 'Gone.';
  return devourBlocker(state, eater, food);
}

/** The one set of eating rules, against any eater (the real one, or the preview's stand-in as it will be by then). */
function devourBlocker(state: GameState, eater: TreasureInstance, food: TreasureInstance): string | null {
  if (eater.uid === food.uid) return 'It cannot eat itself.';
  if (!eater.subdued) return 'Subdue it first.';
  if (!food.subdued) return 'The one being devoured must be subdued first.';
  // An attuned treasure is never food: release it from its slot first (XjoeCZ fed his by mistake).
  if (state.treasures.attuned.includes(food.uid)) return 'It is attuned. Release it from its slot first.';
  if (treasureLocked(state, food.uid)) return 'It is locked. Unlock it first.';
  const eaterDef = treasureDef(eater);
  const foodDef = treasureDef(food);
  if (eaterDef.artificial) return 'A treasure made by hand cannot devour. It can only be devoured.';
  if (eater.defId === rankingOf(eaterDef)[0].id) return 'It already stands first on its Ranking.';
  if (devourWorth(eaterDef, foodDef) <= 0 && (eaterDef.tier ?? 'mortal') !== (foodDef.tier ?? 'mortal')) {
    return eaterDef.tier === 'immortal' ? 'It stands on the Immortal Ranking. Nothing from the first Ranking is worth its trouble.' : 'An immortal treasure is too much for it to swallow.';
  }
  // Each place it climbs, it stops recognising what it used to eat.
  if (devourWorth(eaterDef, foodDef) <= 0) {
    const floor = lowestEdibleRank(eaterDef.rank);
    return foodDef.rank > 0
      ? `Rank ${foodDef.rank} is beneath it now. At rank ${eaterDef.rank} it takes nothing worse than rank ${floor}.`
      : `It holds no place on the Ranking, and there is nothing in it worth taking. Rank ${floor} or better.`;
  }
  return null;
}

/** What feeding this one to that one would be worth, so the choice is made with open eyes. */
export function devourValue(state: GameState, eaterUid: number, foodUid: number): number {
  const eater = findTreasure(state, eaterUid);
  const food = findTreasure(state, foodUid);
  if (!eater || !food) return 0;
  return devourWorth(treasureDef(eater), treasureDef(food));
}

export interface DevourResult {
  text: string;
  climbed: boolean;
}

/** A treasure with a place's worth of progress takes the next place up its Ranking. True if it climbed. */
function climbIfReady(ctx: GameContext, inst: TreasureInstance): boolean {
  const def = treasureDef(inst);
  if (inst.devourPoints < DEVOURS_PER_RANK || def.rank <= 1) return false;
  // Told to keep its place: the bar stops at full, so nothing is stored up for several climbs at once.
  if (inst.hold) {
    inst.devourPoints = DEVOURS_PER_RANK;
    return false;
  }
  // Rounded again: fifths taken from a whole leave 0.6000000000000001 behind.
  inst.devourPoints = Math.round((inst.devourPoints - DEVOURS_PER_RANK) * 100) / 100;
  const next = rankingOf(def).find((t) => t.rank === def.rank - 1);
  if (!next) return false;
  inst.defId = next.id;
  recordHeavenlyTreasure(ctx.state, next.id);
  ctx.log(`${next.icon} Your treasure climbs to rank ${next.rank}: ${next.name}.`, 'realm');
  return true;
}

// ── Tempering with materials ────────────────────────────
//
// Devouring is the road up the Ranking; tempering is a slower one beside it (El: refine a treasure
// with materials too, as the Gu are). Once a day a treasure can be tempered with the beast cores of
// its own band and spirit stones, for half a devouring's worth of progress: a treasure you will not
// feed others to still climbs, a step at a time, and one you feed climbs a little quicker.

export const TEMPER_POINTS = 0.5;
export const TEMPER_CORES = 5;

/** What tempering this treasure takes: the beast cores of its band, and stones by your realm. */
export function temperCost(state: GameState, inst: TreasureInstance): { core: string; cores: number; stones: number } {
  const def = treasureDef(inst);
  return { core: coreOfRealm(Math.max(2, def.realmReq)), cores: TEMPER_CORES, stones: Math.round(300 * Math.pow(4, state.player.realm)) };
}

function treasureDay(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/** Why tempering will never do anything more for this treasure where it stands, or null. */
export function temperingOver(inst: TreasureInstance): string | null {
  const def = treasureDef(inst);
  if (def.artificial) return 'A treasure made by hand is finished as it is.';
  if (inst.defId === rankingOf(def)[0].id) return 'It already stands first on its Ranking.';
  // The top places are reached only by devouring, as the Ranking says (review F19).
  if (def.rank - 1 <= devourOnlyRank(def)) return `Only devouring takes a treasure to rank ${devourOnlyRank(def)} and above.`;
  return null;
}

/** Why this treasure cannot be tempered now, or null. */
export function temperBlocker(state: GameState, uid: number): string | null {
  const inst = findTreasure(state, uid);
  if (!inst) return 'Gone.';
  if (!inst.subdued) return 'Subdue it first.';
  const over = temperingOver(inst);
  if (over) return over;
  // Tempering only fills the bar, so a full one held in place has nothing to gain from it.
  if (inst.hold && inst.devourPoints >= DEVOURS_PER_RANK) return 'Its bar is full, and you are holding it at this rank.';
  if (inst.temperedDay === treasureDay(state)) return 'Tempered today already. Tomorrow.';
  const cost = temperCost(state, inst);
  if (itemCount(state, cost.core) < cost.cores) return `Needs ${cost.cores} ${ITEMS[cost.core].name}s.`;
  if (state.spiritStones < cost.stones) return `Needs ${amount(cost.stones)} spirit stones.`;
  return null;
}

/** Whether tempering now would fill the bar, so the treasure climbs and becomes the next one up. */
export function temperClimbs(state: GameState, uid: number): boolean {
  const inst = findTreasure(state, uid);
  return !!inst && !inst.hold && inst.devourPoints + TEMPER_POINTS >= DEVOURS_PER_RANK;
}

/** Temper a treasure once a day: half a devouring's worth of progress toward its next place. */
export function temperTreasure(ctx: GameContext, uid: number): DevourResult | null {
  const s = ctx.state;
  if (temperBlocker(s, uid)) return null;
  const inst = findTreasure(s, uid)!;
  const cost = temperCost(s, inst);
  removeItem(s, cost.core, cost.cores);
  spendStones(s, cost.stones, 'Treasures');
  inst.temperedDay = treasureDay(s);
  inst.devourPoints = Math.round((inst.devourPoints + TEMPER_POINTS) * 100) / 100;
  const name = treasureDef(inst).name;
  const climbed = climbIfReady(ctx, inst);
  ctx.invalidate();
  const after = treasureDef(inst);
  return {
    climbed,
    text: climbed
      ? `${name} drinks in the cores and climbs: it is ${after.name} now, rank ${after.rank}.`
      : `${name} drinks in the cores. ${Math.round(inst.devourPoints * 10) / 10} of ${DEVOURS_PER_RANK} toward its next place.`,
  };
}

// ── Holding a rank, and tempering every day (the owner's list, 2026-12-22) ──

/** Keep a treasure at its rank, or let it climb again. A bar left full climbs with its next meal or tempering. */
export function toggleTreasureHold(ctx: GameContext, uid: number): void {
  const inst = findTreasure(ctx.state, uid);
  if (!inst) return;
  if (inst.hold) delete inst.hold;
  else inst.hold = true;
  ctx.invalidate();
}

/** Temper this treasure every day, never spending the last `keep` cores; null stops. One treasure at a time. */
export function setDailyTemper(ctx: GameContext, uid: number | null, keep = 0): void {
  const s = ctx.state;
  if (uid === null) delete s.treasures.daily;
  else if (findTreasure(s, uid)) s.treasures.daily = { uid, keep: Math.max(0, Math.floor(Number.isFinite(keep) ? keep : 0)) };
}

/**
 * Why the daily tempering is not tempering, or null while it is. It never takes the step that would make
 * the treasure climb: a climb can change its element and what it does, so that one is always yours.
 */
export function dailyTemperBlocker(state: GameState): string | null {
  const daily = state.treasures.daily;
  if (!daily) return 'Off.';
  const inst = findTreasure(state, daily.uid);
  if (!inst) return 'Gone.';
  if (temperClimbs(state, daily.uid)) return 'The next tempering makes it climb, so that one is left to you.';
  const why = temperBlocker(state, daily.uid);
  if (why) return why;
  const cost = temperCost(state, inst);
  if (itemCount(state, cost.core) - cost.cores < daily.keep) return `Keeping ${amount(daily.keep)} ${ITEMS[cost.core].name}s.`;
  return null;
}

/** The day's tempering of the treasure chosen for it. */
export function tickDailyTemper(ctx: GameContext): void {
  const s = ctx.state;
  const daily = s.treasures.daily;
  if (!daily) return;
  const inst = findTreasure(s, daily.uid);
  if (!inst) {
    delete s.treasures.daily;
    return;
  }
  if (inst.temperedDay === treasureDay(s) || dailyTemperBlocker(s)) return;
  temperTreasure(ctx, daily.uid);
}

/**
 * Potency one meal adds, in meals: what it was worth, up to a full meal of its own element. Held to
 * one meal, a treasure of its own element (worth two) grew it no more than ten scraps did, so the
 * element bonus reached the Ranking and not the numbers (LaughtererOP, 2026-11-22).
 */
export function mealPotency(worth: number): number {
  return Math.min(SAME_ELEMENT_DEVOUR_BONUS, worth);
}

export function devour(ctx: GameContext, eaterUid: number, foodUid: number): DevourResult | null {
  const s = ctx.state;
  if (canDevour(s, eaterUid, foodUid)) return null;
  const eater = findTreasure(s, eaterUid)!;
  const food = findTreasure(s, foodUid)!;
  const eaterDef = treasureDef(eater);
  const foodDef = treasureDef(food);

  const worth = devourWorth(eaterDef, foodDef);
  // Fractions, so a lesser treasure still counts for something. Rounded so they never drift.
  eater.devourPoints = Math.round((eater.devourPoints + worth) * 100) / 100;
  // Its potency grows by what the meal was worth (effectivePotency): thirty scraps worth a tenth each
  // once grew it thirty times, while moving it one place (Laughterer).
  eater.devoured = Math.round((eater.devoured + mealPotency(worth)) * 100) / 100;

  // The devoured treasure is gone, and must leave any slot it occupied. If it was attuned and the
  // one that ate it was not, the eater takes the slot: with two of a kind, feeding the attuned copy
  // to the other emptied the slot, and read as your treasure being eaten instead (XjoeCZ).
  s.treasures.owned = s.treasures.owned.filter((t) => t.uid !== foodUid);
  const eaterAttuned = s.treasures.attuned.includes(eaterUid);
  s.treasures.attuned = s.treasures.attuned.map((u) => (u === foodUid ? (eaterAttuned ? null : eaterUid) : u));

  const climbed = climbIfReady(ctx, eater);
  ctx.invalidate();
  const after = treasureDef(eater);
  const more = Math.max(1, Math.ceil((DEVOURS_PER_RANK - eater.devourPoints) / worth));
  return {
    climbed,
    text: climbed
      ? after.rank === 1
        ? `${eaterDef.name} devours ${foodDef.name} and becomes ${after.name}. It stands first on the ${after.tier === 'immortal' ? 'Immortal' : 'Heavenly'} Ranking. There is nothing left above it.`
        : `${eaterDef.name} devours ${foodDef.name} and becomes ${after.name}, rank ${after.rank} on the ${after.tier === 'immortal' ? 'Immortal' : 'Heavenly'} Ranking. It will not stoop to rank ${lowestEdibleRank(after.rank) + 1} or worse again.`
      : eater.hold
        ? `${after.name} devours ${foodDef.name} and keeps its place at rank ${after.rank}.`
        : `${after.name} devours ${foodDef.name}. ${more} more of that calibre and it climbs.`,
  };
}

// ── Feeding several at once (a player, 2026-11-21) ──
//
// A checklist like the breakthrough pills': tick the treasures to feed, see what the meal will do
// before anything is spent, confirm once. Each is fed in turn, checked again as it goes: a treasure
// that climbs stops recognising lesser food, so what would be refused partway is said beforehand and
// left uneaten.

export interface FeedPreview {
  /** Fed in this order, each with what it is worth when its turn comes. */
  eaten: { uid: number; worth: number }[];
  /** Left uneaten, with why: refused when its turn came, or nothing to gain at the top. */
  wasted: { uid: number; reason: string; /** Listed again after it was already eaten: not a treasure that was kept. */ duplicate?: true }[];
  /** Eaten, but worth less by its turn than now, since the treasure climbed past it: better kept for later. */
  cheapened: { uid: number; now: number; then: number }[];
  /** Where it will stand, and how far toward the next place. */
  rankFrom: number;
  rankTo: number;
  pointsTo: number;
  potencyFrom: number;
  potencyTo: number;
  /** The most it can reach by feeding, where it stands at the end (potencyCap). */
  cap: number;
  /** Potency the meal would have given past the cap: kept on the treasure, but adding nothing now. */
  pastCap: number;
}

/** What feeding these treasures to this one, in this order, would do. Nothing is spent. */
export function previewFeed(state: GameState, eaterUid: number, foodUids: number[]): FeedPreview | null {
  const eater = findTreasure(state, eaterUid);
  if (!eater) return null;
  const sim: TreasureInstance = { ...eater };
  const eaten: FeedPreview['eaten'] = [];
  const wasted: FeedPreview['wasted'] = [];
  const cheapened: FeedPreview['cheapened'] = [];
  const startDef = treasureDef(sim);
  const consumed = new Set<number>();
  for (const uid of foodUids) {
    // Listed twice: the first meal consumes it, so the second entry has nothing left to eat.
    if (consumed.has(uid)) {
      wasted.push({ uid, reason: 'Already eaten earlier in this meal.', duplicate: true });
      continue;
    }
    const food = findTreasure(state, uid);
    if (!food) {
      wasted.push({ uid, reason: 'Gone.' });
      continue;
    }
    // The same rules the meal itself uses, against the treasure as it will be by then.
    const blocked = devourBlocker(state, sim, food);
    if (blocked) {
      wasted.push({ uid, reason: blocked });
      continue;
    }
    const d = treasureDef(sim);
    const worth = devourWorth(d, treasureDef(food));
    const now = devourWorth(startDef, treasureDef(food));
    if (worth < now) cheapened.push({ uid, now, then: worth });
    sim.devourPoints = Math.round((sim.devourPoints + worth) * 100) / 100;
    sim.devoured = Math.round((sim.devoured + mealPotency(worth)) * 100) / 100;
    if (sim.hold) sim.devourPoints = Math.min(DEVOURS_PER_RANK, sim.devourPoints);
    else if (sim.devourPoints >= DEVOURS_PER_RANK && d.rank > 1) {
      const next = rankingOf(d).find((t) => t.rank === d.rank - 1);
      if (next) {
        sim.devourPoints = Math.round((sim.devourPoints - DEVOURS_PER_RANK) * 100) / 100;
        sim.defId = next.id;
      }
    }
    consumed.add(uid);
    eaten.push({ uid, worth });
  }
  return {
    eaten,
    wasted,
    cheapened,
    rankFrom: startDef.rank,
    rankTo: treasureDef(sim).rank,
    pointsTo: sim.devourPoints,
    potencyFrom: effectivePotency(eater),
    potencyTo: effectivePotency(sim),
    cap: potencyCap(treasureDef(sim)),
    pastCap: Math.max(0, uncappedPotency(sim) - Math.max(uncappedPotency(eater), potencyCap(treasureDef(sim)))),
  };
}

/**
 * Feed several treasures to one, in order, each checked again as its turn comes. Only those that
 * pass are eaten; the rest are kept. Returns what happened, said once.
 */
export function devourMany(ctx: GameContext, eaterUid: number, foodUids: number[]): { eaten: number; kept: number; duplicates: number; text: string } {
  const before = findTreasure(ctx.state, eaterUid);
  if (!before) return { eaten: 0, kept: foodUids.length, duplicates: 0, text: 'It is gone.' };
  const fromName = treasureDef(before).name;
  let eaten = 0;
  let climbs = 0;
  const seen = new Set<number>();
  let duplicates = 0;
  for (const uid of foodUids) {
    if (seen.has(uid)) {
      duplicates++;
      continue;
    }
    seen.add(uid);
    if (canDevour(ctx.state, eaterUid, uid)) continue;
    const r = devour(ctx, eaterUid, uid);
    if (!r) continue;
    eaten++;
    if (r.climbed) climbs++;
  }
  const inst = findTreasure(ctx.state, eaterUid)!;
  const after = treasureDef(inst);
  const kept = foodUids.length - duplicates - eaten;
  const text =
    eaten === 0
      ? 'Nothing was eaten: each was refused when its turn came.'
      : `${fromName} devours ${eaten} ${eaten === 1 ? 'treasure' : 'treasures'}${climbs ? ` and climbs ${climbs} ${climbs === 1 ? 'place' : 'places'}, to ${after.name}, rank ${after.rank}` : ''}. ${Math.round(inst.devourPoints * 10) / 10} of ${DEVOURS_PER_RANK} toward its next place.${kept ? ` ${kept} refused and kept.` : ''}`;
  return { eaten, kept, duplicates, text };
}

/**
 * A developed spirit vein occasionally pushes a treasure to the surface. Rolled once per in-game
 * day so it works the same whether the player is watching or away.
 */
export function tickSpiritVein(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.ownSect.founded) return;
  const vein = hallLevel(s, 'spiritVein');
  if (vein <= 0) return;

  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  if (s.treasures.veinDay < 0 || s.treasures.veinDay > today) {
    s.treasures.veinDay = today;
    return;
  }
  const days = Math.min(today - s.treasures.veinDay, 120);
  if (days <= 0) return;
  s.treasures.veinDay = today;

  // Roughly one treasure a season at a full vein, and far rarer at a shallow one.
  const perDay = vein * 0.004;
  for (let i = 0; i < days; i++) {
    if (!chance(s.rng, perDay)) continue;
    const id = rollTreasureFor(s, () => nextFloat(s.rng));
    if (!id) return;
    grantTreasure(ctx, id, s.lastUpdate);
    ctx.log('💠 The spirit vein beneath your sect has pushed something to the surface.', 'loot');
    return;
  }
}

/** Why you cannot refine this Nascent Treasure yet, or null when you can. */
export function refineBlocker(state: GameState, element: Element): string | null {
  const recipe = NASCENT_RECIPE_BY_ELEMENT[element];
  if (!recipe) return 'No such refinement.';
  if (state.treasures.owned.some((t) => t.defId === `nascent_${element}`)) {
    return 'You already hold this one. A second would be no stronger.';
  }
  const alchemy = skillLevel(state, 'alchemy');
  const forging = skillLevel(state, 'forging');
  if (alchemy < recipe.skillLevel || forging < recipe.skillLevel) {
    return `Needs Alchemy and Artifact Forging ${recipe.skillLevel}. You have ${alchemy} and ${forging}.`;
  }
  if (state.spiritStones < recipe.stones) return `Needs ${amount(recipe.stones)} spirit stones.`;
  for (const i of recipe.inputs) {
    if (haveForCost(state, i.itemId) < i.qty) return `Needs ${i.qty} ${ITEMS[i.itemId]?.name ?? i.itemId}.`;
  }
  return null;
}

/** Refine a Nascent Treasure. It arrives already subdued, because it was never wild. */
export function refineNascent(ctx: GameContext, element: Element): boolean {
  const s = ctx.state;
  if (refineBlocker(s, element)) return false;
  const recipe = NASCENT_RECIPE_BY_ELEMENT[element];
  spendStones(s, recipe.stones, 'Treasures');
  for (const i of recipe.inputs) payCost(s, i.itemId, i.qty);
  grantTreasure(ctx, `nascent_${element}`, s.lastUpdate);
  addStat(s, 'nascentRefined');
  return true;
}
