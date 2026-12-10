import { GU_BY_ID, STARVE_DAYS } from '../../data/gu';
import { ITEMS } from '../../data/items';
import { DAY_REAL_SEC } from '../../data/time';
import type { SkillActionDef } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { holds } from './disciplines';
import { guCanStarve, guDef, upkeepOf } from './gu';
import { haveForCost } from './inventory';
import { effectiveLuck, LUCK_CAP, luckBreakthroughBonus, luckyMedian } from './luck';
import { guTended } from './races';
import { isQualitySkill, LUCK_QUALITY_SPREAD, qualityBase, qualityTier } from './crafting';
import { rerollCost } from './divination';
import { localDateKey } from './time';
import { ORDER_MONTH_DAYS } from '../../data/merchants';
import { orderFee, orderPerDay } from './standingOrder';

// Plain numbers for three things the Foundations audit, 8 Dec 2026 found players could not read:
// how long the Gu's shared food lasts and which Gu cannot starve, what today's reading does to the
// breakthrough or craft in front of you, and what a standing order brings, how often, for how much.
// Every figure is worked out by the same rules the day itself applies, so nothing here can promise
// what the game will not do.

// ── Gu: the shared stock, ordinary and protected ───────────────────────────────────────────────────

export interface GuStockLine {
  itemId: string;
  /** What the ordinary Gu eating it take from you each in-game day. */
  perDay: number;
  have: number;
  /** Whole in-game days the stock feeds them all. */
  days: number;
  /** The same, in real seconds (an in-game day is DAY_REAL_SEC). */
  realSec: number;
  /** The Gu that eat from it. */
  eaters: string[];
  /** The choice to carry fewer: without its hungriest eater, how long the stock would last instead. */
  without: { name: string; realSec: number } | null;
}

export interface GuLarder {
  lines: GuStockLine[];
  /** Gu that eat from your stock and, unfed, go dormant and can die. */
  ordinary: string[];
  /** Gu that cannot starve, and why. */
  protectedGu: { name: string; why: string }[];
  /** False at Unity in the Dao of Gu (The Queen): an unfed Gu only sleeps. */
  canDie: boolean;
  /** How long an unfed Gu lasts before it dies, in real seconds. */
  starveSec: number;
}

/**
 * The Gu's food, as tickGu charges it (the Foundations audit, 8 Dec 2026): a Gu your swarm tends eats
 * nothing of yours, so it is left out of the bill and listed as protected; at Unity in the Dao of Gu
 * none can die, so every Gu is protected from death though the hungry still sleep.
 */
export function guLarder(state: GameState): GuLarder {
  const canDie = guCanStarve(state);
  const ordinary: string[] = [];
  const protectedGu: { name: string; why: string }[] = [];
  const byItem = new Map<string, { perDay: number; eaters: { name: string; qty: number }[] }>();
  for (const inst of state.gu.held) {
    const def = guDef(inst);
    if (!def) continue;
    const name = GU_BY_ID[inst.defId]?.name ?? 'A Gu';
    if (guTended(state, inst.uid)) {
      protectedGu.push({ name, why: 'your swarm tends it: it eats none of your food and cannot starve' });
      continue;
    }
    if (canDie) ordinary.push(name);
    else protectedGu.push({ name, why: 'your Dao of Gu at Unity keeps it alive: unfed, it only sleeps' });
    const need = upkeepOf(inst, state);
    const row = byItem.get(need.itemId) ?? { perDay: 0, eaters: [] };
    row.perDay += need.qty;
    row.eaters.push({ name, qty: need.qty });
    byItem.set(need.itemId, row);
  }
  const lines: GuStockLine[] = [...byItem].map(([itemId, row]) => {
    const have = haveForCost(state, itemId);
    const days = Math.floor(have / row.perDay);
    const hungriest = [...row.eaters].sort((a, b) => b.qty - a.qty)[0];
    const rest = row.perDay - hungriest.qty;
    return {
      itemId,
      perDay: row.perDay,
      have,
      days,
      realSec: days * DAY_REAL_SEC,
      eaters: row.eaters.map((e) => e.name),
      without: row.eaters.length > 1 && rest > 0 ? { name: hungriest.name, realSec: Math.floor(have / rest) * DAY_REAL_SEC } : null,
    };
  });
  lines.sort((a, b) => a.days - b.days);
  return { lines, ordinary, protectedGu, canDie, starveSec: STARVE_DAYS * DAY_REAL_SEC };
}

/** The Overview's line for a starving Gu: who, and how long until it dies, or that it cannot. */
export function guWaitingText(state: GameState, duration: (sec: number) => string): string {
  const hungry = state.gu.held.filter((g) => g.hungryDays > 0).sort((a, b) => b.hungryDays - a.hungryDays)[0];
  if (!hungry) return 'A Gu is starving: feed it before it dies';
  const name = GU_BY_ID[hungry.defId]?.name ?? 'A Gu';
  if (!guCanStarve(state)) return `Your ${name} sleeps for want of food: feed it and it wakes`;
  return `Your ${name} is starving: it dies in ${duration(Math.max(0, STARVE_DAYS - hungry.hungryDays) * DAY_REAL_SEC)} unless fed`;
}

// ── Divination: today's reading, where it acts ─────────────────────────────────────────────────────

/** Luck as it stands, and as it would stand without today's fortune (the same clamp effectiveLuck applies). */
function luckWithAndWithout(g: GameContext): { now: number; without: number; fortune: number } {
  const s = g.state;
  const now = effectiveLuck(s, g.mods());
  if (holds(s, 'noStar')) return { now, without: now, fortune: 0 };
  const without = Math.max(0, Math.min(LUCK_CAP, s.player.luck + g.mods().luckFlat));
  return { now, without, fortune: s.daily.fortune };
}

export interface ReadingOnBreakthrough {
  /** Today's fortune, in luck. */
  fortune: number;
  /** What the fortune adds to this breakthrough's chance, in percentage points (negative when it takes). */
  fortunePct: number;
  /** A reading cast today whose hour helps a breakthrough (The Auspicious Hour), while it lasts. */
  buff: { name: string; pct: number; leftSec: number } | null;
  /** The price to cast the stalks again today, or null when today's recast is spent or out of reach. */
  recastThreads: number | null;
}

/**
 * What today's reading does to the breakthrough in front of you (the Foundations audit, 8 Dec 2026):
 * the fortune's share of the luck line in breakthroughChance, and a cast reading's hour. Null when
 * it does nothing.
 */
export function readingOnBreakthrough(g: GameContext, now: number): ReadingOnBreakthrough | null {
  const s = g.state;
  const luck = luckWithAndWithout(g);
  const fortunePct = Math.round((luckBreakthroughBonus(luck.now) - luckBreakthroughBonus(luck.without)) * 1000) / 10;
  const b = s.buffs.find((x) => x.remainingSec > 0 && x.modifiers.some((m) => m.key === 'breakthroughChance' && m.value > 0) && x.id === 'auspiciousHour');
  const buff = b ? { name: b.name, pct: b.modifiers.filter((m) => m.key === 'breakthroughChance').reduce((n, m) => n + m.value, 0), leftSec: b.remainingSec } : null;
  if (!fortunePct && !buff) return null;
  return { fortune: luck.fortune, fortunePct, buff, recastThreads: recastPrice(s, now) };
}

export interface ReadingOnCraft {
  fortune: number;
  /** How far the fortune moves this craft's likely quality, in quality points. */
  qualityShift: number;
  /** The likely grade tier with today's fortune, and without it. */
  likelyTier: number;
  likelyTierWithout: number;
  recastThreads: number | null;
}

/**
 * What today's fortune does to a graded craft (the Foundations audit, 8 Dec 2026): the quality roll
 * is luck's (rollQuality, systems/crafting.ts), so the fortune moves where it likely lands. Null for
 * a craft with no quality, or when the fortune moves nothing.
 */
export function readingOnCraft(g: GameContext, def: SkillActionDef, now: number): ReadingOnCraft | null {
  if (!isQualitySkill(def.skill)) return null;
  const luck = luckWithAndWithout(g);
  const shift = (luckyMedian(luck.now) - luckyMedian(luck.without)) * LUCK_QUALITY_SPREAD;
  const qualityShift = Math.round(shift * 10) / 10;
  if (!qualityShift) return null;
  const base = qualityBase(g, def);
  return {
    fortune: luck.fortune,
    qualityShift,
    likelyTier: qualityTier(base + (luckyMedian(luck.now) - 0.5) * LUCK_QUALITY_SPREAD),
    likelyTierWithout: qualityTier(base + (luckyMedian(luck.without) - 0.5) * LUCK_QUALITY_SPREAD),
    recastThreads: recastPrice(g.state, now),
  };
}

/** The price to recast today's fortune, or null once today's recast is spent. Whether the Divination page is open is the page's to say. */
function recastPrice(state: GameState, now: number): number | null {
  return state.divination.rerollDate === localDateKey(now) ? null : rerollCost(state);
}

// ── The merchants' standing order: what comes, how often, for how much ────────────────────────────

export interface OrderQuote {
  itemId: string;
  name: string;
  /** Brought each delivery. */
  perDelivery: number;
  /** Real seconds between deliveries (one in-game day). */
  everySec: number;
  /** Brought in a real hour. */
  perHour: number;
  /** A month's fee, and the real seconds a month of deliveries covers. */
  monthFee: number;
  monthSec: number;
  /** What each one delivered comes to, in spirit stones. */
  eachPrice: number;
}

/** The standing order's terms in plain numbers (the Foundations audit, 8 Dec 2026). Null for a material it cannot bring. */
export function orderQuote(itemId: string): OrderQuote | null {
  const perDelivery = orderPerDay(itemId);
  if (perDelivery <= 0) return null;
  const monthFee = orderFee(itemId);
  return {
    itemId,
    name: ITEMS[itemId]?.name ?? itemId,
    perDelivery,
    everySec: DAY_REAL_SEC,
    perHour: Math.round((perDelivery * 3600) / DAY_REAL_SEC),
    monthFee,
    monthSec: ORDER_MONTH_DAYS * DAY_REAL_SEC,
    eachPrice: Math.round(monthFee / (perDelivery * ORDER_MONTH_DAYS)),
  };
}
