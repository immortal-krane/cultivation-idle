import { ALL_DAO_ORDER, daoFruitFor, daoInsightBar, DAOS, type DaoId } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { SKILL_ACTIONS } from '../../data/skills';
import { MAIN_DAO_REGION, REGION_BY_NAME } from '../../data/worlds';
import {
  BOLT_EVERY_SEC, BOLT_SEC, BOLT_WINDOW_SEC, DREAM_MAX_SEC, DREAM_PACE, DRIFT_EVERY_SEC, DRIFT_MAX, DRIFT_PACE, DRIFT_RETURN_SEC, GARDEN_BEDS, GARDEN_GOODS, GARDEN_PACE,
  OMEN_CLEAR_PACE, OMEN_CLEAR_SEC, OMEN_EVERY_SEC, OMEN_FAVOUR_SEC, OMEN_STAR_GOODS, OMENS, SPIRIT_BOUND_PACE, SPIRIT_EVERY_SEC, SPIRIT_REST_SEC, SPIRITS_MAX,
  CURRENT_PACES, CURRENT_SHIFT_SEC, STEWARD_BASE, STEWARD_MAX, STEWARD_PER_REALM, KEEPSAKE_QTY, MONUMENT_PACE, MONUMENTS, REGION_GOODS, RULE_WORLDS, SANCTUARY, SMALL_INSIGHT_SHARE,
  STEP_GOODS_LEVEL, STEP_GOODS_QTY, STEP_INSIGHT, STEP_REALM, STEP_SEC, STEP_STONES, TIDE_HIGH, TIDE_LOW, TIDE_PERIOD_SEC, TIDE_RELEASE_SEC,
  TIDE_STORE_AT, TIDE_STORES_MAX, TIME_LANDS, VENT_RATES, VENT_SEC_PER_POINT, WORLD_STAGES, type GatherSkill, type WorldRule, type WorldStage,
} from '../../data/worldGrowth';
import { realmTitle } from '../../data/realms';
import { MASTER_DAOS_TENDING_MULT } from '../../data/legacy';
import { smallDaoAt } from '../../data/smallDaos';
import { spendStones, type GameContext, type GameState, type WorldDev } from '../state';
import { gainInsightSpilling } from './dao';
import { abilityValue } from './daoAbilities';
import { addItem, itemCount, removeItem } from './inventory';
import { natalSpares } from './natal';
import { bestDaoLevel, mainWorldLit, smallWorldLit } from './worlds';
import { amount } from '../numText';
import { wallClock } from '../clock';

/**
 * Growing a lit world, seed to sanctuary, by tending it (roadmap stage 42, release 3; the numbers and
 * the four rules are in data/worldGrowth.ts). A world is known by its key: a great Dao's id, or "s" and
 * a small Dao's place in the order they arrive. What you grow is kept through every life.
 */

export const smallWorldKey = (n: number) => `s${n}`;

/** The one spelling of a world's key: a great Dao's id, or "s" and a whole number with no leading zeros. Anything else is null. */
export function canonicalWorldKey(key: unknown): string | null {
  if (typeof key !== 'string') return null;
  if (Object.hasOwn(DAOS, key)) return key;
  return /^s(0|[1-9][0-9]*)$/.test(key) && Number.isSafeInteger(Number(key.slice(1))) ? key : null;
}

/**
 * The canonical key an older or hand-made spelling stands for ("s", "s00", "s0.0" are all "s0"), or null
 * when it names no world. Used only to put a save right; the game's own reads take canonical keys alone.
 */
export function aliasToCanonicalKey(key: string): string | null {
  const exact = canonicalWorldKey(key);
  if (exact) return exact;
  if (!key.startsWith('s') || key.trim() !== key) return null;
  const n = Number(key.slice(1));
  return Number.isSafeInteger(n) && n >= 0 ? smallWorldKey(n) : null;
}

/** A world's own name, as the galaxy shows it: its great Dao, or the small Dao it was lit for. */
export function worldName(key: string): string {
  const k = canonicalWorldKey(key);
  if (k === null) return 'A world of yours';
  if (Object.hasOwn(DAOS, k)) return DAOS[k as DaoId].name;
  return smallDaoAt(Number(k.slice(1))).name;
}

function daoOfKey(key: string): DaoId | null {
  return Object.hasOwn(DAOS, key) ? (key as DaoId) : null;
}

export function worldKeyLit(s: GameState, key: string): boolean {
  const k = canonicalWorldKey(key);
  if (k === null) return false;
  const dao = daoOfKey(k);
  if (dao) return mainWorldLit(s, dao);
  return smallWorldLit(s, Number(k.slice(1)));
}

export function worldDev(s: GameState, key: string): WorldDev | null {
  const k = canonicalWorldKey(key);
  if (k === null) return null;
  return s.legacy.worlds?.[k] ?? null;
}

export function worldStage(s: GameState, key: string): WorldStage {
  return worldDev(s, key)?.stage ?? 0;
}

export function worldRule(key: string): WorldRule | null {
  const dao = daoOfKey(key);
  return (dao && RULE_WORLDS[dao]) || null;
}

function devFor(s: GameState, key: string, region: string): WorldDev {
  const k = canonicalWorldKey(key);
  if (k === null) throw new Error(`Not a world key: ${String(key)}`);
  s.legacy.worlds ??= {};
  return (s.legacy.worlds[k] ??= { stage: 0, progressSec: 0, paid: false, region });
}

/** The great Dao a world's insight goes to: its own, or for a small world its region's best begun. */
export function worldDao(s: GameState, key: string, region: string): DaoId | null {
  const own = daoOfKey(key);
  if (own) return own;
  const great = ALL_DAO_ORDER.filter((id) => MAIN_DAO_REGION[id] === region);
  return great.sort((a, b) => bestDaoLevel(s, b) - bestDaoLevel(s, a))[0] ?? null;
}

/** The best of a gathering skill's goods at or below a gathering level. */
export function goodsAt(skill: GatherSkill, level: number): string {
  const actions = Object.values(SKILL_ACTIONS)
    .filter((a) => a.skill === skill && a.level <= level && a.outputs.length > 0)
    .sort((a, b) => b.level - a.level);
  return actions[0].outputs[0].itemId;
}

export interface Offering {
  itemId: string;
  qty: number;
  stones: number;
}

/** What the next step asks to be offered, or null at Sanctuary. */
export function offeringFor(s: GameState, key: string, region: string): Offering | null {
  const stage = worldStage(s, key);
  if (stage >= SANCTUARY) return null;
  const skill = REGION_GOODS[region] ?? 'mining';
  return { itemId: goodsAt(skill, STEP_GOODS_LEVEL[stage]), qty: STEP_GOODS_QTY[stage], stones: STEP_STONES[stage] };
}

/** Why the next step cannot be begun now, or null. The offering is asked for separately. */
export function stepBlocker(s: GameState, key: string): string | null {
  if (!worldKeyLit(s, key)) return 'This world is not lit yet.';
  const stage = worldStage(s, key);
  if (stage >= SANCTUARY) return 'This world is a sanctuary: it has grown as far as a world grows.';
  if (s.player.realm < STEP_REALM[stage]) return `Growing it to ${WORLD_STAGES[stage + 1]} needs ${realmTitle(STEP_REALM[stage])}.`;
  return null;
}

export type OfferingFilter = 'any' | 'needed' | 'made';

/**
 * The world list's two growth filters (The Three Thousand): by the stage a lit world stands at, and by
 * whether its next step's offering can be made and has not been, or is made already. An unlit world has
 * neither, so either filter leaves it out.
 */
export function worldPassesGrowth(s: GameState, key: string, stage: number | null, offering: OfferingFilter): boolean {
  if (stage === null && offering === 'any') return true;
  if (!worldKeyLit(s, key)) return false;
  if (stage !== null && worldStage(s, key) !== stage) return false;
  if (offering === 'any') return true;
  const paid = !!worldDev(s, key)?.paid;
  return offering === 'made' ? paid : !paid && !stepBlocker(s, key);
}

/** Make the next step's offering. */
export function makeWorldOffering(g: GameContext, key: string, region: string): boolean {
  const s = g.state;
  if (!REGION_BY_NAME[region] || stepBlocker(s, key)) return false;
  const dev = worldDev(s, key);
  if (dev?.paid) return false;
  const o = offeringFor(s, key, region)!;
  if (itemCount(s, o.itemId) < o.qty || s.spiritStones < o.stones) return false;
  removeItem(s, o.itemId, o.qty);
  spendStones(s, o.stones, 'worlds');
  devFor(s, key, region).paid = true;
  g.log(`You leave ${o.qty} ${ITEMS[o.itemId]?.name ?? o.itemId} and ${amount(o.stones)} spirit stones on the world. It takes them in.`, 'info');
  return true;
}

/**
 * What you have done in a world, read from the save (a player, 2026-11-21): a world merely opened
 * has no record, or an empty one; a world worked on has grown a step, has tending toward the next,
 * its offering made, a steward, or any of its own work begun. Saves from before this read the same.
 */
export function worldWork(s: GameState, key: string): { worked: boolean; stage: number; done: number; need: number; paid: boolean; steward: boolean; tending: boolean } {
  const dev = worldDev(s, key);
  const { done, need } = stepProgress(s, key);
  const tending = s.action?.type === 'tendWorld' && s.action.world === key;
  if (!dev) return { worked: false, stage: 0, done, need, paid: false, steward: false, tending };
  const own = [dev.vents?.some((v) => v > 0), (dev.restored ?? 0) > 0, dev.lands?.some((l) => l > 0), (dev.beds ?? 0) > 0, (dev.bound ?? 0) > 0, (dev.dreams ?? 0) > 0, (dev.drifted ?? 0) > 0, (dev.tides ?? 0) > 0];
  const worked = dev.stage > 0 || done > 0 || dev.paid || dev.steward !== undefined || own.some(Boolean) || tending;
  return { worked, stage: dev.stage, done, need, paid: dev.paid, steward: dev.steward !== undefined, tending };
}

/**
 * Worlds a steward stands in but cannot grow: its next offering not made, or the next step beyond your
 * realm. What the Three Thousand's mark in the sidebar asks you to look at (Legion, 2026-11-29).
 */
export function stalledWorlds(s: GameState): string[] {
  return Object.entries(s.legacy.worlds ?? {})
    .filter(([key, dev]) => dev.steward !== undefined && (!dev.paid || stepBlocker(s, key) !== null))
    .map(([key]) => key);
}

/** Whether you can take up tending a world again now, or why not. */
export function resumeBlocker(s: GameState, key: string): string | null {
  // A sanctuary first: it has no next step, so no offering is ever due (Aaru, 2026-11-22).
  const step = stepBlocker(s, key);
  if (step) return step;
  if (!worldDev(s, key)?.paid) return 'Its offering for this step is not made yet';
  return null;
}

/** Begin tending a world whose offering is made. */
export function startTending(g: GameContext, key: string): boolean {
  const s = g.state;
  const dev = worldDev(s, key);
  if (!dev?.paid || stepBlocker(s, key)) return false;
  s.action = { type: 'tendWorld', world: key };
  return true;
}

// ── The rules ───────────────────────────────────────────

/** A small, fixed hash: the same world and the same half hour give the same currents everywhere. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** The pace each of the Time world's lands has now. */
export function currentPaces(dev: WorldDev, key: string): number[] {
  const shift = Math.floor((dev.currentSec ?? 0) / CURRENT_SHIFT_SEC);
  const h = hash(`${key}:${dev.stage}:${shift}`);
  const r = h % 4;
  const flip = (h >> 3) & 1;
  return TIME_LANDS.map((_, i) => CURRENT_PACES[flip ? (3 - ((i + r) % 4)) : (i + r) % 4]);
}

/** How high the tide is now, 0 to 1, by your own clock. */
export function tideLevel(now: number): number {
  return 0.5 + 0.5 * Math.sin((2 * Math.PI * (now / 1000)) / TIDE_PERIOD_SEC);
}

const tideCycle = (now: number) => Math.floor(now / 1000 / TIDE_PERIOD_SEC);

export function canStoreTide(dev: WorldDev, now: number): boolean {
  return tideLevel(now) >= TIDE_STORE_AT && (dev.tides ?? 0) < TIDE_STORES_MAX && dev.tideCycle !== tideCycle(now);
}

/** How fast tending this world goes now. */
export function tendingPace(s: GameState, key: string, now: number): number {
  return rulePace(s, key, now) * heldWholePace(s) * masterDaosPace(s);
}

/** Master of the 3000 Daos (Imprint Tree): tending every world goes half as fast again. */
export function masterDaosPace(s: GameState): number {
  return (s.legacy.perks.masterOfDaos ?? 0) > 0 ? MASTER_DAOS_TENDING_MULT : 1;
}

/**
 * Held Whole, the Dao of the World's ability (data/daoAbilities.ts), quickens tending your worlds as it
 * quickens a universe taking shape. It used to reach only the universe, at Dao Ancestor, so a Dao
 * slotted from its first Dao Seed did nothing for most of a life (a player, 2026-11-21).
 */
export function heldWholePace(s: GameState): number {
  return 1 + abilityValue(s, 'world') / 100;
}

/** A world's own pace, from its rule: currents, tides, gardens and the rest. */
function rulePace(s: GameState, key: string, now: number): number {
  const dev = worldDev(s, key);
  if (!dev) return 1;
  switch (worldRule(key)) {
    case 'monuments':
      return 1 + (dev.restored ?? 0) * MONUMENT_PACE;
    case 'tides':
      return (TIDE_LOW + (TIDE_HIGH - TIDE_LOW) * tideLevel(now)) * ((dev.releaseSec ?? 0) > 0 ? 2 : 1);
    case 'currents':
      return currentPaces(dev, key)[dev.land ?? 0];
    case 'gardens':
      return 1 + (dev.beds ?? 0) * GARDEN_PACE;
    case 'spirits':
      return 1 + (dev.boundNow ?? 0) * SPIRIT_BOUND_PACE;
    case 'omens':
      return (dev.clearSec ?? 0) > 0 ? OMEN_CLEAR_PACE : 1;
    case 'fragments':
      return 1 - (dev.drifted ?? 0) * DRIFT_PACE;
    default:
      return 1;
  }
}

/** A step's tending so far and needed: the Time world's is its four lands together. */
export function stepProgress(s: GameState, key: string): { done: number; need: number } {
  const dev = worldDev(s, key);
  const stage = dev?.stage ?? 0;
  const need = STEP_SEC[Math.min(stage, STEP_SEC.length - 1)];
  if (!dev) return { done: 0, need };
  if (worldRule(key) === 'currents') {
    const each = need / TIME_LANDS.length;
    return { done: (dev.lands ?? []).reduce((t, x) => t + Math.min(each, x), 0), need };
  }
  return { done: Math.min(need, dev.progressSec), need };
}

function stepDone(s: GameState, key: string): boolean {
  const { done, need } = stepProgress(s, key);
  return done >= need - 1e-6;
}

/** The world has grown a step: its insight, its keepsake, and the next step to begin. */
function completeStep(g: GameContext, key: string): void {
  const s = g.state;
  const dev = worldDev(s, key)!;
  dev.stage = Math.min(SANCTUARY, dev.stage + 1) as WorldStage;
  dev.progressSec = 0;
  dev.paid = false;
  dev.vents = undefined;
  dev.lands = undefined;
  dev.currentSec = 0;
  dev.releaseSec = 0;
  // The six rules of stage 42's end begin each step afresh; spirits bound go to work on the next.
  dev.boltIn = undefined;
  dev.boltOpen = 0;
  dev.beds = 0;
  dev.spirits = 0;
  dev.spiritClock = 0;
  dev.boundNow = dev.bound ?? 0;
  dev.bound = 0;
  dev.omen = null;
  dev.omenIn = undefined;
  dev.clearSec = 0;
  dev.drifted = 0;
  dev.driftClock = 0;
  const wandering = dev.extraGoods ?? 0;
  dev.extraGoods = 0;
  const reached = dev.stage;
  const dao = worldDao(s, key, dev.region);
  if (dao) {
    const share = STEP_INSIGHT[reached - 1] * (daoOfKey(key) ? 1 : SMALL_INSIGHT_SHARE);
    gainInsightSpilling(g, dao, daoInsightBar(dao, s.daos[dao].level) * share);
  }
  const keep = KEEPSAKE_QTY[reached - 1];
  if (keep > 0) addItem(s, goodsAt(REGION_GOODS[dev.region] ?? 'mining', STEP_GOODS_LEVEL[Math.min(reached, 3)] + 15), keep);
  if (wandering > 0) addItem(s, goodsAt(REGION_GOODS[dev.region] ?? 'mining', STEP_GOODS_LEVEL[Math.min(reached, 3)]), wandering);
  if (reached === SANCTUARY) addItem(s, daoFruitFor(s.player.realm), 1);
  if (s.action?.type === 'tendWorld' && s.action.world === key) s.action = null;
  // A sanctuary needs no more tending: its steward comes home, free for other work.
  let home = '';
  if (reached === SANCTUARY && dev.steward !== undefined) {
    const steward = s.lineage.disciples.find((d) => d.uid === dev.steward);
    delete dev.steward;
    if (steward) home = ` ${steward.name}, who tended it, comes home.`;
  }
  g.log(
    reached === SANCTUARY
      ? `🌏 The world you have tended is whole: a sanctuary. Something of it comes back to you, and a Dao Fruit with it.${home}`
      : `🌏 The world you have tended grows: it is ${WORLD_STAGES[reached]} now.${dao ? ` Its Dao opens a little further to you.` : ''}`,
    'success',
  );
}

/** Tending one world for a while, at a share of your own pace. Stops at the end of a step. */
function tendFor(g: GameContext, key: string, dt: number, now: number, share: number): void {
  const s = g.state;
  const dev = worldDev(s, key);
  if (!dev) return;
  const rule = worldRule(key);
  const stage = dev.stage;
  let left = dt;
  // In pieces, so that currents shift, tides turn and vents fill as they would second by second.
  while (left > 0 && dev.paid && dev.stage === stage) {
    const step = Math.min(left, 60);
    left -= step;
    const pace = tendingPace(s, key, now - left * 1000) * share;
    if (rule === 'eruptions') {
      dev.vents = (dev.vents ?? VENT_RATES.map(() => 0)).map((p, i) => {
        const next = p + (VENT_RATES[i] * step) / 60;
        // Left alone, a full vent bursts, and what it held is lost.
        return next >= 100 ? 0 : next;
      });
    }
    if (rule === 'tides' && (dev.releaseSec ?? 0) > 0) dev.releaseSec = Math.max(0, dev.releaseSec! - step);
    ruleTick(dev, key, rule, step);
    if (rule === 'currents') {
      const each = STEP_SEC[dev.stage] / TIME_LANDS.length;
      dev.lands ??= TIME_LANDS.map(() => 0);
      // A land that has caught up hands its time to the next one still behind.
      if (dev.lands[dev.land ?? 0] >= each) {
        const next = dev.lands.findIndex((x) => x < each);
        if (next >= 0) dev.land = next;
      }
      dev.lands[dev.land ?? 0] += step * pace;
      dev.currentSec = (dev.currentSec ?? 0) + step;
    } else {
      dev.progressSec += step * pace;
    }
    if (stepDone(s, key)) completeStep(g, key);
  }
}

// ── Stewards (release 4) ─────────────────────────────────

/** The share of your pace a disciple tends at: more for a disciple further along. */
export function stewardShare(s: GameState, uid: number): number {
  const d = s.lineage.disciples.find((x) => x.uid === uid);
  return d ? Math.min(STEWARD_MAX, STEWARD_BASE + STEWARD_PER_REALM * d.realm) : 0;
}

/** The world a disciple is steward of, if any. */
export function stewardOf(s: GameState, uid: number): string | null {
  return Object.entries(s.legacy.worlds ?? {}).find(([, d]) => d.steward === uid)?.[0] ?? null;
}

/** Send a disciple to tend a world for you; one world each. */
export function assignSteward(g: GameContext, key: string, uid: number, region: string): boolean {
  const s = g.state;
  const d = s.lineage.disciples.find((x) => x.uid === uid);
  if (!d || !worldKeyLit(s, key) || worldStage(s, key) >= SANCTUARY || !REGION_BY_NAME[region]) return false;
  const other = stewardOf(s, uid);
  if (other) delete s.legacy.worlds[other].steward;
  devFor(s, key, region).steward = uid;
  g.log(`${d.name} goes to tend a world of yours, and will keep at it while you are busy.`, 'info');
  return true;
}

/** One steward's line in the ledger: who, where, how far the world has grown, and what it waits on. */
export interface StewardLine {
  uid: number;
  name: string;
  key: string;
  world: string;
  region: string;
  stage: string;
  /** What the player can see at a glance: tending, or what it needs from them. */
  status: string;
  /** True when the world waits on the player (an offering, a realm), not on time. */
  waiting: boolean;
}

/**
 * The steward ledger (a review, 2026-11-18): every disciple tending a world, with what that world
 * needs. Those waiting on you come first, so coming back says at once which world needs you.
 */
export function stewardLedger(s: GameState): StewardLine[] {
  const out: StewardLine[] = [];
  for (const [key, dev] of Object.entries(s.legacy.worlds ?? {})) {
    if (dev.steward === undefined || dev.stage >= SANCTUARY) continue;
    const d = s.lineage.disciples.find((x) => x.uid === dev.steward);
    if (!d) continue;
    const blocker = stepBlocker(s, key);
    const offering = !dev.paid ? offeringFor(s, key, dev.region) : null;
    let status: string;
    if (blocker) status = blocker;
    else if (offering) {
      const goods = `${amount(offering.qty)} ${ITEMS[offering.itemId]?.name ?? offering.itemId}`;
      status = `Waiting for an offering: ${goods} and ${amount(offering.stones)} spirit stones.`;
    } else {
      const { done, need } = stepProgress(s, key);
      status = `Tending, ${Math.floor((done / Math.max(1, need)) * 100)}% of the way to ${WORLD_STAGES[dev.stage + 1]}.`;
    }
    out.push({ uid: d.uid, name: d.name, key, world: worldName(key), region: dev.region, stage: WORLD_STAGES[dev.stage], status, waiting: !!blocker || !!offering });
  }
  return out.sort((a, b) => Number(b.waiting) - Number(a.waiting) || a.world.localeCompare(b.world));
}

export function recallSteward(g: GameContext, key: string): boolean {
  const dev = worldDev(g.state, key);
  if (dev?.steward === undefined) return false;
  delete dev.steward;
  return true;
}

/** A second of tending, or a long stretch of it while away: yours, and your stewards'. */
export function tickTending(g: GameContext, dt: number, now = wallClock()): void {
  const s = g.state;
  let yours: string | null = null;
  if (s.action?.type === 'tendWorld') {
    const key = s.action.world;
    const dev = worldDev(s, key);
    if (!dev || !dev.paid || stepBlocker(s, key)) s.action = null;
    else {
      yours = key;
      // A steward on the world you are tending works beside you.
      tendFor(g, key, dt, now, 1 + (dev.steward !== undefined ? stewardShare(s, dev.steward) : 0));
    }
  }
  for (const [key, dev] of Object.entries(s.legacy.worlds ?? {})) {
    if (dev.steward === undefined || key === yours) continue;
    // A disciple of a past life is gone with it; one left on a sanctuary (before stewards came home
    // at the last step) is free again.
    if (!s.lineage.disciples.some((d) => d.uid === dev.steward) || dev.stage >= SANCTUARY) {
      delete dev.steward;
      continue;
    }
    if (!dev.paid || stepBlocker(s, key)) continue;
    tendFor(g, key, dt, now, stewardShare(s, dev.steward));
  }
  // The dreaming world dreams on while no one tends it.
  for (const [key, dev] of Object.entries(s.legacy.worlds ?? {})) {
    if (worldRule(key) !== 'dreams' || !dev.paid || stepBlocker(s, key) || beingTended(s, key)) continue;
    dev.dreams = Math.min(DREAM_MAX_SEC, (dev.dreams ?? 0) + dt * DREAM_PACE);
  }
}

/** What each of the six later rules does with a piece of tending. */
function ruleTick(dev: WorldDev, key: string, rule: WorldRule | null, step: number): void {
  if (rule === 'bolts') {
    if ((dev.boltOpen ?? 0) > 0) dev.boltOpen = Math.max(0, dev.boltOpen! - step);
    else {
      dev.boltIn = (dev.boltIn ?? BOLT_EVERY_SEC) - step;
      if (dev.boltIn <= 0) {
        dev.boltOpen = BOLT_WINDOW_SEC;
        dev.boltIn = BOLT_EVERY_SEC;
      }
    }
  } else if (rule === 'spirits') {
    dev.spiritClock = (dev.spiritClock ?? 0) + step;
    while (dev.spiritClock >= SPIRIT_EVERY_SEC) {
      dev.spiritClock -= SPIRIT_EVERY_SEC;
      dev.spirits = Math.min(SPIRITS_MAX, (dev.spirits ?? 0) + 1);
    }
  } else if (rule === 'omens') {
    if ((dev.clearSec ?? 0) > 0) dev.clearSec = Math.max(0, dev.clearSec! - step);
    dev.omenIn = (dev.omenIn ?? OMEN_EVERY_SEC) - step;
    if (dev.omenIn <= 0) {
      // A new omen, and the old one, unread, is gone.
      dev.omenCount = (dev.omenCount ?? 0) + 1;
      dev.omen = OMENS[hash(`${key}:${dev.stage}:${dev.omenCount}`) % OMENS.length];
      dev.omenIn = OMEN_EVERY_SEC;
    }
  } else if (rule === 'fragments') {
    dev.driftClock = (dev.driftClock ?? 0) + step;
    while (dev.driftClock >= DRIFT_EVERY_SEC) {
      dev.driftClock -= DRIFT_EVERY_SEC;
      dev.drifted = Math.min(DRIFT_MAX, (dev.drifted ?? 0) + 1);
    }
  }
}

/** Tending added at once by a rule, and the step it may finish. */
function addTending(g: GameContext, key: string, sec: number): void {
  const dev = worldDev(g.state, key)!;
  dev.progressSec += sec;
  if (stepDone(g.state, key)) completeStep(g, key);
}

export type LaterRuleAct = 'catchBolt' | 'plantBed' | 'restSpirit' | 'bindSpirit' | 'readOmen' | 'wakeDream' | 'pullFragment';

/** The six later rules' own acts: catch, plant, lay to rest, bind, read, wake, pull back. */
export function laterRuleAct(g: GameContext, key: string, act: LaterRuleAct): boolean {
  const s = g.state;
  const dev = worldDev(s, key);
  if (!dev || !dev.paid || stepBlocker(s, key)) return false;
  const rule = worldRule(key);
  switch (act) {
    case 'catchBolt':
      if (rule !== 'bolts' || (dev.boltOpen ?? 0) <= 0 || !beingTended(s, key)) return false;
      dev.boltOpen = 0;
      addTending(g, key, BOLT_SEC);
      return true;
    case 'plantBed': {
      if (rule !== 'gardens' || (dev.beds ?? 0) >= GARDEN_BEDS) return false;
      const goods = offeringFor(s, key, dev.region)!.itemId;
      if (itemCount(s, goods) < GARDEN_GOODS) return false;
      removeItem(s, goods, GARDEN_GOODS);
      dev.beds = (dev.beds ?? 0) + 1;
      return true;
    }
    case 'restSpirit':
      if (rule !== 'spirits' || (dev.spirits ?? 0) <= 0) return false;
      dev.spirits! -= 1;
      addTending(g, key, SPIRIT_REST_SEC);
      return true;
    case 'bindSpirit':
      if (rule !== 'spirits' || (dev.spirits ?? 0) <= 0 || (dev.bound ?? 0) >= SPIRITS_MAX) return false;
      dev.spirits! -= 1;
      dev.bound = (dev.bound ?? 0) + 1;
      return true;
    case 'readOmen': {
      if (rule !== 'omens' || !dev.omen) return false;
      const omen = dev.omen;
      dev.omen = null;
      if (omen === 'favour') addTending(g, key, OMEN_FAVOUR_SEC);
      else if (omen === 'clear') dev.clearSec = OMEN_CLEAR_SEC;
      else dev.extraGoods = (dev.extraGoods ?? 0) + OMEN_STAR_GOODS;
      return true;
    }
    case 'wakeDream': {
      if (rule !== 'dreams' || (dev.dreams ?? 0) < 1) return false;
      const dreamt = dev.dreams!;
      dev.dreams = 0;
      addTending(g, key, dreamt);
      return true;
    }
    case 'pullFragment':
      if (rule !== 'fragments' || (dev.drifted ?? 0) <= 0) return false;
      dev.drifted! -= 1;
      addTending(g, key, DRIFT_RETURN_SEC);
      return true;
  }
}

/** Whether anyone, you or a steward, is tending this world now. */
export function beingTended(s: GameState, key: string): boolean {
  const dev = worldDev(s, key);
  if (!dev?.paid) return false;
  return (s.action?.type === 'tendWorld' && s.action.world === key) || (dev.steward !== undefined && s.lineage.disciples.some((d) => d.uid === dev.steward));
}

/** Eruptions: send a vent down a valley while tending, and what it carries builds the world. */
export function redirectVent(g: GameContext, key: string, vent: number): boolean {
  const s = g.state;
  const dev = worldDev(s, key);
  if (worldRule(key) !== 'eruptions' || !dev?.vents || !beingTended(s, key)) return false;
  const p = dev.vents[vent] ?? 0;
  if (p < 1) return false;
  dev.vents[vent] = 0;
  dev.progressSec += p * VENT_SEC_PER_POINT;
  if (stepDone(s, key)) completeStep(g, key);
  return true;
}

/** The realm of sword each monument asks for: the later ones a better blade. */
export const MONUMENT_SWORD_REALM = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/**
 * The swords in your bag fit to restore the next monument. Never the copy a natal bond lives in: a
 * spare of your natal sword can be set into the stone, its last copy cannot (systems/natal.ts, AD-0077).
 */
export function monumentSwords(s: GameState, key: string): string[] {
  const dev = worldDev(s, key);
  const next = dev?.restored ?? 0;
  if (next >= MONUMENTS) return [];
  return Object.keys(s.bank)
    .filter((id) => natalSpares(s, id) > 0)
    .filter((id) => {
      const e = ITEMS[id]?.equip;
      return e?.weaponType === 'jian' && e.realmReq >= MONUMENT_SWORD_REALM[next];
    });
}

/** Monuments: restore the next one with a sword of your own. */
export function restoreMonument(g: GameContext, key: string, itemId: string, region: string): boolean {
  const s = g.state;
  if (worldRule(key) !== 'monuments' || !worldKeyLit(s, key) || !monumentSwords(s, key).includes(itemId)) return false;
  removeItem(s, itemId, 1);
  const dev = devFor(s, key, region);
  dev.restored = (dev.restored ?? 0) + 1;
  g.log(`🗡️ You set ${ITEMS[itemId].name} into the broken monument. It stands again: ${dev.restored} of ${MONUMENTS}.`, 'success');
  return true;
}

/** Currents: tend one land of the Time world. */
export function chooseLand(g: GameContext, key: string, land: number, region: string): boolean {
  if (worldRule(key) !== 'currents' || land < 0 || land >= TIME_LANDS.length || !worldKeyLit(g.state, key)) return false;
  devFor(g.state, key, region).land = land;
  return true;
}

/** Tides: store one at high water. */
export function storeTide(g: GameContext, key: string, region: string, now = wallClock()): boolean {
  if (worldRule(key) !== 'tides' || !worldKeyLit(g.state, key)) return false;
  const dev = devFor(g.state, key, region);
  if (!canStoreTide(dev, now)) return false;
  dev.tides = (dev.tides ?? 0) + 1;
  dev.tideCycle = tideCycle(now);
  return true;
}

/** Tides: let a stored one out, to tend at double pace for a while. */
export function releaseTide(g: GameContext, key: string): boolean {
  const dev = worldDev(g.state, key);
  if (worldRule(key) !== 'tides' || !dev || (dev.tides ?? 0) <= 0 || (dev.releaseSec ?? 0) > 0) return false;
  dev.tides! -= 1;
  dev.releaseSec = TIDE_RELEASE_SEC;
  return true;
}

/** How many of your worlds stand at each step and beyond Seed, for the page. */
export function grownWorlds(s: GameState): number {
  return Object.values(s.legacy.worlds ?? {}).filter((d) => d.stage > 0).length;
}

/**
 * The one world you can move forward now (roadmap stage 52): one whose offering is made and is not
 * being tended (tend it), else one whose offering you can make (make it), else the nearest one still
 * short, and of what. Null when no world you have worked on can grow.
 */
export function nextWorldStep(s: GameState): { key: string; kind: 'tend' | 'offer' | 'short'; text: string } | null {
  let tend: { key: string; share: number } | null = null;
  let offer: string | null = null;
  let short: { key: string; text: string } | null = null;
  for (const [key, dev] of Object.entries(s.legacy.worlds ?? {})) {
    if (stepBlocker(s, key)) continue;
    const tending = s.action?.type === 'tendWorld' && s.action.world === key;
    if (dev.paid) {
      if (tending) continue;
      const { done, need } = stepProgress(s, key);
      if (!tend || done / need > tend.share) tend = { key, share: done / need };
      continue;
    }
    const o = offeringFor(s, key, dev.region);
    if (!o) continue;
    if (itemCount(s, o.itemId) >= o.qty && s.spiritStones >= o.stones) offer ??= `${key}|you hold its offering (${o.qty} ${ITEMS[o.itemId]?.name ?? o.itemId} and ${amount(o.stones)} spirit stones): make it to begin the next step`;
    else short ??= { key, text: `its offering asks for ${o.qty} ${ITEMS[o.itemId]?.name ?? o.itemId} and ${amount(o.stones)} spirit stones` };
  }
  if (tend) return { key: tend.key, kind: 'tend', text: `its offering is made: tend it toward ${WORLD_STAGES[worldStage(s, tend.key) + 1]}` };
  if (offer) {
    const [key, text] = offer.split('|');
    return { key, kind: 'offer', text };
  }
  return short ? { key: short.key, kind: 'short', text: short.text } : null;
}

/**
 * Put a save's stored world progress under canonical keys. Two spellings of one world are merged: the
 * further stage wins, then the further tending; an offering already made on either record at that stage
 * stays made (so it is never asked for, or paid, twice), and a steward is kept. Returns how many were merged.
 */
export function mergeWorldAliases(s: GameState): number {
  const worlds = s.legacy?.worlds;
  if (!worlds || typeof worlds !== 'object') return 0;
  let merged = 0;
  for (const key of Object.keys(worlds)) {
    const canon = aliasToCanonicalKey(key);
    if (canon === null || canon === key) continue;
    const alias = worlds[key];
    delete worlds[key];
    merged++;
    const home = Object.hasOwn(worlds, canon) ? worlds[canon] : undefined;
    if (!home) {
      worlds[canon] = alias;
      continue;
    }
    const aliasWins = alias.stage > home.stage || (alias.stage === home.stage && alias.progressSec > home.progressSec);
    const [best, other] = aliasWins ? [alias, home] : [home, alias];
    const paid = best.paid || (other.stage === best.stage && other.paid);
    const steward = best.steward ?? other.steward;
    worlds[canon] = { ...other, ...best, paid, ...(steward !== undefined ? { steward } : {}) };
  }
  return merged;
}
