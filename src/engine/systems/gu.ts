import { addStat, spendStones } from '../state';
import { guTended } from './races';
import { abilityValue, atUnity } from './daoAbilities';
import {
  apertureCapacity,
  apertureUsed,
  FOOD_WARNING_DAYS,
  GU_BY_ID,
  GU_GRADE_MULT,
  GU_MAX_GRADE,
  GU_UNLOCK_TAMING_LEVEL,
  KILLER_MOVES,
  STARVE_DAYS,
  STARVING_POTENCY,
  type GuDef,
  type KillerMoveDef,
} from '../../data/gu';
import { realmTitle } from '../../data/realms';
import { ITEMS } from '../../data/items';
import { feedDaos } from './dao';
import { DAY_REAL_SEC } from '../../data/time';
import type { BonusLayer, Modifier } from '../../data/types';
import type { GameContext, GameState, GuInstance } from '../state';
import { haveForCost, payCost } from './inventory';
import { skillLevel } from './skills';
import { amount, an } from '../numText';

// Gu cultivation. See docs/SPEC.md (M15) §2.

function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export function guUnlocked(state: GameState): boolean {
  return skillLevel(state, 'beastTaming') >= GU_UNLOCK_TAMING_LEVEL;
}

export function guDef(inst: GuInstance): GuDef | undefined {
  return GU_BY_ID[inst.defId];
}

export function capacity(state: GameState): number {
  return apertureCapacity(state.player.realm, state.sense.tempered);
}

export function used(state: GameState): number {
  return apertureUsed(state.gu.held);
}

/** The fewest days of food any Gu you hold has left. Infinity when you hold none. */
export function shortestFood(state: GameState): number {
  return state.gu.held.reduce((min, inst) => Math.min(min, daysOfFood(state, inst)), Infinity);
}

/** A dormant Gu gives nothing until it is fed; a fed one gives its ability, more for each grade it was refined upward. */
export function potencyOf(inst: GuInstance): number {
  return inst.hungryDays > 0 ? STARVING_POTENCY : 1 + GU_GRADE_MULT * (inst.grade ?? 0);
}

/** What a Gu eats a day: one more for every grade it was refined upward. */
export function upkeepOf(inst: GuInstance, state?: GameState): { itemId: string; qty: number } {
  const def = guDef(inst)!;
  const qty = def.upkeep.qty + (inst.grade ?? 0);
  // Kept and Fed: they eat less, never below one.
  return { itemId: def.upkeep.itemId, qty: state ? Math.max(1, Math.ceil(qty * (1 - abilityValue(state, 'gu') / 100))) : qty };
}

/** Its rank in the aperture: its own, and one more for every grade. */
export function weightOf(inst: GuInstance): number {
  return (guDef(inst)?.rank ?? 1) + (inst.grade ?? 0);
}

/** The killer moves whose Gu are all held and all awake. */
export function activeKillerMoves(state: GameState): KillerMoveDef[] {
  const awake = new Set(state.gu.held.filter((g) => g.hungryDays === 0).map((g) => g.defId));
  return KILLER_MOVES.filter((k) => k.gu.every((id) => awake.has(id)));
}

/** What the things living in your aperture are doing for you, and the killer moves they make together. */
export function guSources(state: GameState): { source: string; modifiers: Modifier[]; layer?: BonusLayer }[] {
  const out: { source: string; modifiers: Modifier[]; layer?: BonusLayer }[] = state.gu.held.map((inst) => {
    const def = guDef(inst)!;
    const p = potencyOf(inst);
    return {
      source: inst.hungryDays > 0 ? `${def.name} (dormant)` : def.name,
      modifiers: def.modifiers.map((m) => ({ key: m.key, value: Math.round(m.value * p * 10) / 10 })),
    };
  });
  for (const k of activeKillerMoves(state)) out.push({ source: `Killer move: ${k.name}`, modifiers: k.modifiers, layer: 'killerMoves' });
  return out;
}

export function refineBlocker(state: GameState, defId: string): string | null {
  const def = GU_BY_ID[defId];
  if (!def) return 'No such Gu.';
  if (!guUnlocked(state)) return `Gu refinement wants Beast Taming ${GU_UNLOCK_TAMING_LEVEL}.`;
  if (state.gu.held.some((g) => g.defId === defId)) return 'You already hold one. A second would only eat more.';
  if (skillLevel(state, 'beastTaming') < def.tamingLevel) {
    return `Beast Taming ${def.tamingLevel} required, or it eats you instead.`;
  }
  if (def.realmReq !== undefined && state.player.realm < def.realmReq) return `An immortal Gu: it wants ${realmTitle(def.realmReq)}.`;
  if (used(state) + def.rank > capacity(state)) {
    return `Your aperture has no room. It needs ${def.rank}, and ${capacity(state) - used(state)} is free.`;
  }
  if (state.spiritStones < def.refineCost) return `Needs ${amount(def.refineCost)} spirit stones.`;
  for (const i of def.refineInputs) {
    if (haveForCost(state, i.itemId) < i.qty) return `Needs ${i.qty} ${ITEMS[i.itemId]?.name ?? i.itemId}.`;
  }
  return null;
}

export function refineGu(ctx: GameContext, defId: string): boolean {
  const s = ctx.state;
  if (refineBlocker(s, defId)) return false;
  const def = GU_BY_ID[defId];

  spendStones(s, def.refineCost, 'Gu');
  for (const i of def.refineInputs) payCost(s, i.itemId, i.qty);
  s.gu.held.push({ uid: s.gu.nextUid++, defId, hungryDays: 0, fedTotal: 0, refinedAt: s.lastUpdate, grade: 0 });
  s.gu.refined++;
  ctx.log(`${def.icon} You refine ${an(def.name)}. It is alive, and it is already hungry.`, 'realm');
  ctx.invalidate();
  return true;
}

/** What refining a held Gu upward costs: its own stones and materials again, more for each grade. */
export function upwardCost(inst: GuInstance): { stones: number; items: { itemId: string; qty: number }[] } {
  const def = guDef(inst)!;
  const times = (inst.grade ?? 0) + 1;
  return { stones: def.refineCost * times * 2, items: def.refineInputs.map((i) => ({ itemId: i.itemId, qty: i.qty * times })) };
}

/** Why this Gu cannot be refined upward now, or null. */
export function upwardBlocker(state: GameState, uid: number): string | null {
  const inst = state.gu.held.find((g) => g.uid === uid);
  if (!inst || !guDef(inst)) return 'No such Gu.';
  if ((inst.grade ?? 0) >= GU_MAX_GRADE) return 'Refined as far upward as it goes.';
  if (inst.hungryDays > 0) return 'Feed it first: a dormant Gu takes nothing in.';
  if (used(state) + 1 > capacity(state)) return 'Your aperture has no room for it to grow.';
  const cost = upwardCost(inst);
  if (state.spiritStones < cost.stones) return `Needs ${amount(cost.stones)} spirit stones.`;
  for (const i of cost.items) if (haveForCost(state, i.itemId) < i.qty) return `Needs ${i.qty} ${ITEMS[i.itemId]?.name ?? i.itemId}.`;
  return null;
}

/**
 * Refine a held Gu upward: another of its kind refined into it. A rank heavier in the aperture, its
 * ability half again as strong, and it eats one more a day.
 */
export function refineUpward(ctx: GameContext, uid: number): boolean {
  const s = ctx.state;
  if (upwardBlocker(s, uid)) return false;
  const inst = s.gu.held.find((g) => g.uid === uid)!;
  const cost = upwardCost(inst);
  spendStones(s, cost.stones, 'Gu');
  for (const i of cost.items) payCost(s, i.itemId, i.qty);
  inst.grade = (inst.grade ?? 0) + 1;
  s.gu.refined++;
  // As far upward as it goes: the Gu Spirit is found (roadmap stage 63, systems/races.ts).
  if (inst.grade >= GU_MAX_GRADE) addStat(s, 'guRaisedFull');
  ctx.log(`${guDef(inst)!.icon} Your ${guDef(inst)!.name} takes another of its kind into itself and grows heavier, and stronger.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Let one go. It does not survive being released, and that is the honest framing. */
export function releaseGu(ctx: GameContext, uid: number): void {
  const s = ctx.state;
  const inst = s.gu.held.find((g) => g.uid === uid);
  if (!inst) return;
  const def = guDef(inst);
  s.gu.held = s.gu.held.filter((g) => g.uid !== uid);
  ctx.log(`You let the ${def?.name ?? 'Gu'} go. It does not last long outside you.`, 'warning');
  ctx.invalidate();
}

export interface FeedReport {
  fed: string[];
  starving: string[];
  died: string[];
}

/**
 * Feed every Gu you hold, once per in-game day. Anything you cannot feed starves, weakens, and
 * eventually dies. This is the bill the whole system exists to send you.
 */
export function tickGu(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.gu.held.length) {
    s.gu.lastFedDay = dayIndex(s);
    return;
  }
  const today = dayIndex(s);
  if (s.gu.lastFedDay < 0) {
    s.gu.lastFedDay = today;
    return;
  }
  // Up to a real day and a little more at once: long enough for a Gu left unfed that long to die.
  const days = Math.min(STARVE_DAYS + 30, today - s.gu.lastFedDay);
  if (days <= 0) return;
  s.gu.lastFedDay = today;

  const report: FeedReport = { fed: [], starving: [], died: [] };

  for (let day = 0; day < days; day++) {
    for (const inst of [...s.gu.held]) {
      const def = guDef(inst);
      if (!def) continue;
      const need = upkeepOf(inst, s);
      // A Gu Spirit's swarm tends this one: it eats nothing of yours (roadmap stage 63).
      const tended = guTended(s, inst.uid);
      if (tended || haveForCost(s, need.itemId) >= need.qty) {
        if (!tended) payCost(s, need.itemId, need.qty);
        inst.fedTotal += need.qty;
        feedDaos(ctx, ['gu'], 20 * (1 + s.player.realm));
        if (inst.hungryDays > 0) report.fed.push(def.name);
        inst.hungryDays = 0;
      } else {
        inst.hungryDays++;
        // The Queen: dormant, never dead.
        if (inst.hungryDays >= STARVE_DAYS && guCanStarve(s)) {
          s.gu.held = s.gu.held.filter((g) => g.uid !== inst.uid);
          s.gu.starved++;
          report.died.push(def.name);
        } else if (inst.hungryDays === 1 && !report.starving.includes(def.name)) {
          // Said once, when it first goes dormant. Every in-game day after was the same line again,
          // every four minutes for a real day, until the Chronicle held nothing else.
          report.starving.push(def.name);
        }
      }
    }
  }

  for (const name of new Set(report.died)) ctx.log(`💀 Your ${name} went a whole day unfed and died.`, 'danger');
  for (const name of new Set(report.starving)) {
    if (!report.died.includes(name)) ctx.log(`${name} has gone dormant for want of food. Feed it and it wakes.`, 'warning');
  }
  // Said once a real hour or so, before the food runs out rather than after.
  const left = shortestFood(s);
  if (left < FOOD_WARNING_DAYS && !report.starving.length && (s.gu.warnedDay < 0 || today - s.gu.warnedDay >= FOOD_WARNING_DAYS)) {
    s.gu.warnedDay = today;
    ctx.log(`🐛 Your Gu have less than an hour of food left. Stock up, or they go dormant.`, 'warning');
  }
  if (report.died.length || report.starving.length) ctx.invalidate();
}

/** Whether an unfed Gu can die: not while the Dao of Gu is at Unity (The Queen, data/daoUnity.ts). */
export function guCanStarve(state: GameState): boolean {
  return !atUnity(state, 'gu');
}

/**
 * The hungriest Gu you hold, for the page's warning: its name, the in-game days left before it
 * dies, and whether it can die at all. The same rule tickGu applies, so the page never promises a
 * death the day will not bring. Null when every Gu is fed.
 */
export function hungriestGu(state: GameState): { name: string; days: number; canDie: boolean } | null {
  const canDie = guCanStarve(state);
  let worst: { name: string; days: number; canDie: boolean } | null = null;
  for (const g of state.gu.held) {
    if (g.hungryDays <= 0) continue;
    const days = Math.max(0, STARVE_DAYS - g.hungryDays);
    if (!worst || days < worst.days) worst = { name: GU_BY_ID[g.defId]?.name ?? 'A Gu', days, canDie };
  }
  return worst;
}

/** How many days of food you actually have for each Gu, so the bill is visible in advance. */
export function daysOfFood(state: GameState, inst: GuInstance): number {
  if (!guDef(inst)) return 0;
  // A Gu the swarm tends eats nothing of yours, so its food never runs out, and the day charges
  // nothing for it: it is left out of the others' bill too (roadmap stage 63).
  if (guTended(state, inst.uid)) return Infinity;
  // Every Gu that eats the same thing eats from the same stack: counted once, not once each, and at
  // the bill the day really charges (the Gu Dao's saving included: review F15).
  const item = upkeepOf(inst, state).itemId;
  const perDay = state.gu.held.filter((g) => guDef(g) && !guTended(state, g.uid) && upkeepOf(g, state).itemId === item).reduce((sum, g) => sum + upkeepOf(g, state).qty, 0);
  return Math.floor(haveForCost(state, item) / perDay);
}

/**
 * If your Gu eat this item, what spending `spend` of it leaves them: what they eat a day and the
 * in-game days of food left after. Null when no Gu eats it. A pill batch that spends Spirit Grass
 * spends a Moonlight Gu's meals too (the Foundations audit, 8 Dec 2026), so the plan says so.
 */
export function guFoodAfter(state: GameState, itemId: string, spend: number): { perDay: number; days: number } | null {
  const bill = dailyUpkeep(state).find((b) => b.itemId === itemId);
  if (!bill || bill.qty <= 0) return null;
  return { perDay: bill.qty, days: Math.floor(Math.max(0, bill.have - spend) / bill.qty) };
}

/** The whole daily bill, across everything you hold: a Gu the swarm tends costs nothing (roadmap stage 63). */
export function dailyUpkeep(state: GameState): { itemId: string; qty: number; have: number }[] {
  const totals = new Map<string, number>();
  for (const inst of state.gu.held) {
    if (!guDef(inst) || guTended(state, inst.uid)) continue;
    const need = upkeepOf(inst, state);
    totals.set(need.itemId, (totals.get(need.itemId) ?? 0) + need.qty);
  }
  return [...totals].map(([itemId, qty]) => ({ itemId, qty, have: haveForCost(state, itemId) }));
}
