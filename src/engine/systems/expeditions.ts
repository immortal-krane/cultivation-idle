import { daoInsightBar } from '../../data/daos';
import { ITEMS } from '../../data/items';
import {
  EXPEDITION_FROM_STAGE, EXPEDITION_GOODS_BASE, EXPEDITION_GOODS_PER_STAGE, EXPEDITION_HOURS_MAX, EXPEDITION_HOURS_MIN, EXPEDITION_INSIGHT,
  EXPEDITION_RARE_CHANCE, EXPEDITION_SLOTS, EXPEDITION_STONES_PER_HOUR, REGION_GOODS, SMALL_INSIGHT_SHARE, slotsAt, STEP_GOODS_LEVEL,
} from '../../data/worldGrowth';
import { regionDistance, REGION_BY_NAME } from '../../data/worlds';
import { chance } from '../rng';
import { addStat, spendStones, type GameContext, type GameState } from '../state';
import { gainInsightSpilling } from './dao';
import { addItem } from './inventory';
import { goodsAt, worldDao, worldDev, worldKeyLit, worldStage } from './worldGrowth';
import { wallClock } from '../clock';
import { professionCap } from '../../data/skills';
import { noteRoadSailed } from './daoLaws';

/**
 * Expeditions (roadmap stage 42, release 4; the owner's choice of 2026-11-15): a ship from one of your
 * grown worlds to another lit world and home again, hours by real time, the farther the longer. It
 * brings back the far region's goods, insight into its Dao, and now and then a rare find. The galaxy
 * shows them crossing.
 */

/** The highest level of goods a ship brings back, whatever your realm. */
export const EXPEDITION_GOODS_LEVEL_MAX = 100;

/**
 * The level of goods a ship brings home: its world's step (data/worldGrowth.ts, STEP_GOODS_LEVEL), or,
 * once your crafts reach past it, what is 20 levels under your realm's profession ceiling, to 100. The
 * fitting-out grows with your realm (expeditionCost), but the goods stopped at level 60 whatever you
 * had become, so a late ship cost ten times an early one to bring back what nobody past Earth Immortal
 * still used (the progression rework).
 */
export function expeditionGoodsLevel(fromStage: number, realm: number): number {
  const step = STEP_GOODS_LEVEL[Math.min(STEP_GOODS_LEVEL.length - 1, fromStage)];
  return Math.max(step, Math.min(EXPEDITION_GOODS_LEVEL_MAX, professionCap(realm) - 20));
}

/** The goods a ship from a world of this stage brings home from that region, as your realm stands now: what the page shows and the ship brings. */
export function expeditionHaul(s: GameState, fromStage: number, toRegion: string): { itemId: string; qty: number } {
  return {
    itemId: goodsAt(REGION_GOODS[toRegion] ?? 'mining', expeditionGoodsLevel(fromStage, s.player.realm)),
    qty: EXPEDITION_GOODS_BASE + EXPEDITION_GOODS_PER_STAGE * fromStage,
  };
}

export function expeditionSlots(s: GameState): number {
  return slotsAt(EXPEDITION_SLOTS, s.player.realm);
}

export function expeditionHours(fromRegion: string, toRegion: string): number {
  return Math.min(EXPEDITION_HOURS_MAX, Math.round((EXPEDITION_HOURS_MIN + 4 * regionDistance(fromRegion, toRegion)) * 2) / 2);
}

export function expeditionCost(s: GameState, hours: number): number {
  return Math.round(hours * EXPEDITION_STONES_PER_HOUR * (1 + s.player.realm));
}

/** The worlds you can send a ship from: grown to Habitable at least, with no ship of theirs out. */
export function harbours(s: GameState): string[] {
  const out = new Set((s.legacy.expeditions ?? []).map((e) => e.from));
  return Object.entries(s.legacy.worlds ?? {})
    .filter(([k, d]) => d.stage >= EXPEDITION_FROM_STAGE && !out.has(k) && worldKeyLit(s, k))
    .map(([k]) => k);
}

/** Why a ship cannot go from here to there now, or null. */
export function expeditionBlocker(s: GameState, from: string, to: string, toRegion: string): string | null {
  if (worldStage(s, from) < EXPEDITION_FROM_STAGE) return 'Ships set out only from a world grown to Habitable.';
  if (from === to) return 'A ship has to go somewhere else.';
  if (!worldKeyLit(s, to) || !REGION_BY_NAME[toRegion]) return 'Ships go only to lit worlds.';
  const out = s.legacy.expeditions ?? [];
  if (out.some((e) => e.from === from)) return "This world's ship is already out.";
  if (out.length >= expeditionSlots(s)) return `You have ${expeditionSlots(s)} ships out already, as many as your realm can keep.`;
  const hours = expeditionHours(worldDev(s, from)!.region, toRegion);
  if (s.spiritStones < expeditionCost(s, hours)) return 'Not enough spirit stones to fit out the ship.';
  return null;
}

export function sendExpedition(g: GameContext, from: string, to: string, toRegion: string, now = wallClock()): boolean {
  const s = g.state;
  if (expeditionBlocker(s, from, to, toRegion)) return false;
  const hours = expeditionHours(worldDev(s, from)!.region, toRegion);
  spendStones(s, expeditionCost(s, hours), 'worlds');
  s.legacy.expeditions ??= [];
  s.legacy.expeditions.push({ from, to, toRegion, fromStage: worldStage(s, from), depart: now, back: now + hours * 3600_000 });
  g.log(`⛵ A ship leaves one of your worlds for ${toRegion}. It will be ${hours} hours there and back.`, 'info');
  return true;
}

/** Ships home: what they bring back. */
export function tickExpeditions(g: GameContext, now = wallClock()): void {
  const s = g.state;
  const list = s.legacy.expeditions ?? [];
  if (!list.some((e) => e.back <= now)) return;
  s.legacy.expeditions = list.filter((e) => e.back > now);
  for (const e of list.filter((x) => x.back <= now)) {
    const { itemId: goods, qty } = expeditionHaul(s, e.fromStage, e.toRegion);
    addItem(s, goods, qty);
    const dao = worldDao(s, e.to, e.toRegion);
    if (dao) gainInsightSpilling(g, dao, daoInsightBar(dao, s.daos[dao].level) * EXPEDITION_INSIGHT * (e.to === dao ? 1 : SMALL_INSIGHT_SHARE));
    const rare = chance(s.rng, EXPEDITION_RARE_CHANCE) ? (s.player.realm >= 6 ? 'stele_rubbing' : 'dao_enlightenment_tea') : null;
    if (rare) addItem(s, rare, 1);
    addStat(s, 'expeditionsHome');
    // A road sailed home: the Law of Space can fold it next time (systems/daoLaws.ts).
    noteRoadSailed(s, e.from, e.toRegion);
    g.log(`⛵ A ship comes home from ${e.toRegion} with ${qty} ${ITEMS[goods]?.name ?? goods}${rare ? ` and, wrapped in silk, ${ITEMS[rare].name}` : ''}.`, 'success');
  }
}
