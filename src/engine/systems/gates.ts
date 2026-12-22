import { bornGenius } from './ascent';
import { familiarDose, noteFamiliarDose } from './imprintLife';
import { seasonToxicityMult } from './weather';
import {
  ACUPOINTS,
  BREACH_FAIL_PRESSURE_KEPT,
  BREACH_FAIL_TURBULENCE,
  BREACH_MAX_CHANCE,
  BREACH_MIN_CHANCE,
  INNATE_TALENT_MULT,
  MAJOR_ACUPOINTS,
  MINOR_BENEFITS,
  REFINE_COST_MULT,
  REFINE_MAX,
  REFINE_REALMS,
  type MajorAcupointDef,
} from '../../data/cycles';
import { ITEMS } from '../../data/items';
import { realmTitle, stageRequirement } from '../../data/realms';
import { nextFloat } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { averagePurity, rootTalent } from './character';
import { chaosActive } from './namedRoots';
import { CHAOS_TALENT } from '../../data/namedRoots';
import { addTurbulence } from './circulation';
import { itemCount, removeItem } from './inventory';
import { freeBreaches, noteBreachFailed, spendFreeBreach } from './imprintDao';
import { effectiveLuck } from './luck';

// The Eight Heavenly Gates (major acupoints). See docs/SPEC.md (M1.5) §1.2.

export function gateDef(id: string): MajorAcupointDef | undefined {
  return MAJOR_ACUPOINTS.find((m) => m.id === id);
}

export function gateCost(def: MajorAcupointDef): number {
  return Math.round(def.costMult * stageRequirement(def.realmReq, 0));
}

export function isGateOpen(state: GameState, id: string): boolean {
  return state.gates.opened.includes(id);
}

export function gateRequirements(state: GameState, def: MajorAcupointDef): { label: string; met: boolean }[] {
  return [
    { label: `Realm: ${realmTitle(def.realmReq)}`, met: state.player.realm >= def.realmReq },
    ...def.requiresMinor.map((p) => ({ label: `${ACUPOINTS[p].name} opened`, met: state.circulation.opened.includes(p) })),
    ...def.requiresMajor.map((m) => ({ label: `${gateDef(m)!.name} opened`, met: isGateOpen(state, m) })),
  ];
}

export function gateUnlocked(state: GameState, def: MajorAcupointDef): boolean {
  return gateRequirements(state, def).every((r) => r.met);
}

/** Whether the gate under assault can be tried now: its pressure full, or a try that asks none (A Gate Worn Thin). */
export function breachReady(state: GameState): boolean {
  const a = state.gates.assault;
  const def = a ? gateDef(a.target) : undefined;
  return !!a && !!def && (a.pressure >= gateCost(def) || freeBreaches(state, def.id) > 0);
}

/** Whether this is a gate pill you hold: asked of one item, where the odds need no look through the whole ring. */
export function holdsBreachPill(state: GameState, id: string): boolean {
  return !!ITEMS[id]?.pill?.breachBonus && itemCount(state, id) > 0;
}

export function breachPills(state: GameState): string[] {
  return Object.keys(state.bank).filter((id) => holdsBreachPill(state, id));
}

/**
 * Each failed breach of a gate steadies the next, to a ceiling, as a failed breakthrough does
 * (hentaiko; engine/systems/cultivation.ts, BREAKTHROUGH_PER_TRY). Still under BREACH_MAX_CHANCE, and
 * a failure still costs the injury and most of the pressure, so it only shortens a long bad run.
 */
export const BREACH_PER_TRY = 0.05;
export const BREACH_TRY_CAP = 0.25;

/** Talent: spirit root quality, with a bonus for an innate physique. 1.0 ≈ an average Human Root. */
export function talentMultiplier(state: GameState): number {
  // An awake Chaos Root weighs as CHAOS_TALENT, a grade between Earth and Variant (data/namedRoots.ts).
  const talent = chaosActive(state) ? CHAOS_TALENT * (0.5 + averagePurity(state.player.root) / 100) : rootTalent(state.player.root);
  return (talent / 1.2) * (bornGenius(state) ? INNATE_TALENT_MULT : 1);
}

/**
 * The odds of a breach, and how they are made up. `raw` is the sum before the cap: a cultivator past
 * the cap gains nothing from a gate pill, and the page has to say so (Max4 saw 60% whatever pills he
 * ticked, and was spending 9,500-stone Immortal Pills on nothing).
 */
export function breachChance(g: GameContext, def: MajorAcupointDef, pillIds: string[]): { chance: number; raw: number; capped: boolean; parts: { label: string; value: number }[] } {
  const s = g.state;
  const mods = g.mods();
  const talent = talentMultiplier(s);
  const purityFactor = 0.5 + s.circulation.purity / 100;
  const parts = [{ label: `Base ${Math.round(def.baseChance * 100)}% × talent ×${talent.toFixed(2)} × purity ×${purityFactor.toFixed(2)}`, value: def.baseChance * talent * purityFactor }];
  const luck = effectiveLuck(s, mods);
  parts.push({ label: `Luck (${Math.round(luck)})`, value: (luck - 50) * 0.002 });
  if (mods.acupointChancePct) parts.push({ label: 'Gate breaching bonuses', value: mods.acupointChancePct / 100 });
  for (const id of new Set(pillIds)) {
    if (holdsBreachPill(s, id)) parts.push({ label: ITEMS[id].name, value: ITEMS[id].pill!.breachBonus! });
  }
  const tries = s.gates.failed?.[def.id] ?? 0;
  if (tries > 0) parts.push({ label: `Earlier tries (${tries})`, value: Math.min(BREACH_TRY_CAP, tries * BREACH_PER_TRY) });
  const raw = parts.reduce((sum, p) => sum + p.value, 0);
  return { chance: Math.max(BREACH_MIN_CHANCE, Math.min(BREACH_MAX_CHANCE, raw)), raw, capped: raw >= BREACH_MAX_CHANCE, parts };
}

/**
 * The gate pills that would actually raise the odds, of those ticked: taken in order of what each
 * adds, and only while the odds are below the cap. A pill that would add nothing stays in the ring.
 */
export function usefulBreachPills(g: GameContext, def: MajorAcupointDef, pillIds: string[]): string[] {
  let odds = breachChance(g, def, []).raw;
  const out: string[] = [];
  const ticked = [...new Set(pillIds)].filter((id) => holdsBreachPill(g.state, id)).sort((a, b) => ITEMS[b].pill!.breachBonus! - ITEMS[a].pill!.breachBonus!);
  for (const id of ticked) {
    if (odds >= BREACH_MAX_CHANCE) break;
    out.push(id);
    odds += ITEMS[id].pill!.breachBonus!;
  }
  return out;
}

/** What starting an assault on `id` would throw away: the pressure held on a different gate. */
export function assaultSwitchLoss(s: GameState, id: string): { gate: string; pressure: number } | null {
  const a = s.gates.assault;
  if (!a || a.target === id || a.pressure <= 0) return null;
  return { gate: gateDef(a.target)?.name ?? 'another gate', pressure: Math.floor(a.pressure) };
}

export function startAssault(g: GameContext, id: string): boolean {
  const s = g.state;
  const def = gateDef(id);
  if (!def || isGateOpen(s, id) || !gateUnlocked(s, def)) return false;
  if (s.gates.assault?.target === id) return true;
  if (s.gates.assault && s.gates.assault.pressure > 0) {
    g.log(`You turn your qi away from the ${gateDef(s.gates.assault.target)?.name}; the pressure against it dissipates.`, 'warning');
  }
  s.gates.assault = { target: id, pressure: 0 };
  g.log(`You begin gathering pressure against the ${def.name}.`, 'info');
  return true;
}

export function cancelAssault(g: GameContext): void {
  g.state.gates.assault = null;
}

/** Adds qi pressure to the current assault. Returns the qi actually absorbed. */
export function addPressure(g: GameContext, qi: number): number {
  const a = g.state.gates.assault;
  const def = a ? gateDef(a.target) : undefined;
  if (!a || !def) return 0;
  const room = gateCost(def) - a.pressure;
  const used = Math.max(0, Math.min(room, qi));
  a.pressure += used;
  if (used > 0 && a.pressure >= gateCost(def)) g.log(`Pressure against the ${def.name} is full. Attempt the breach when ready.`, 'info');
  return used;
}

export function attemptBreach(g: GameContext, pillIds: string[]): { success: boolean; chance: number } | null {
  const s = g.state;
  const a = s.gates.assault;
  const def = a ? gateDef(a.target) : undefined;
  // A Gate Worn Thin (Acupoint Echo): a try earned by two failures asks no pressure.
  const free = !!a && !!def && a.pressure < gateCost(def) && freeBreaches(s, def.id) > 0;
  if (!a || !def || (a.pressure < gateCost(def) && !free)) return null;
  if (free) spendFreeBreach(s, def.id);

  // Only the pills that raise the odds are taken; one that would add nothing past the cap is kept.
  const used = usefulBreachPills(g, def, pillIds);
  const { chance } = breachChance(g, def, used);
  for (const id of used) {
    const free = familiarDose(s, id);
    if (removeItem(s, id, 1)) {
      if (free) noteFamiliarDose(s, id);
      else s.player.toxicity += (ITEMS[id].pill?.toxicity ?? 0) * seasonToxicityMult(s);
    }
  }
  const kept = [...new Set(pillIds)].filter((id) => !used.includes(id) && breachPills(s).includes(id));
  if (kept.length) g.log(`Your odds were already as high as a gate allows, so you keep the ${kept.map((id) => ITEMS[id].name).join(' and ')}.`, 'info');
  addStat(s, 'breachAttempts');

  if (nextFloat(s.rng) < chance) {
    s.gates.opened.push(def.id);
    if (s.gates.failed) delete s.gates.failed[def.id];
    s.gates.assault = null;
    addStat(s, 'gatesOpened');
    g.log(`The ${def.name} bursts open! Heaven and earth qi roar through a gate few mortals ever open.`, 'realm');
    g.invalidate();
    return { success: true, chance };
  }

  if (!free) a.pressure *= BREACH_FAIL_PRESSURE_KEPT;
  if (noteBreachFailed(s, def.id, free)) g.log(`✨ A Gate Worn Thin: the ${def.name} has given a little. Your next try at it needs no pressure.`, 'info');
  s.gates.failed ??= {};
  s.gates.failed[def.id] = (s.gates.failed[def.id] ?? 0) + 1;
  s.buffs = s.buffs.filter((b) => b.id !== 'meridianInjury');
  s.buffs.push({ id: 'meridianInjury', name: 'Meridian Injury', kind: 'injury', modifiers: [{ key: 'cultivationPct', value: -50 }], remainingSec: 900 });
  g.log(`The ${def.name} holds. The rebound tears your meridians.`, 'danger');
  addTurbulence(g, BREACH_FAIL_TURBULENCE);
  g.invalidate();
  return { success: false, chance };
}

// ── Refining acupoints (data/cycles.ts) ──────────────────────────────────────────────────────────

export function refinedRank(state: GameState, point: string): number {
  return state.gates.refined?.[point] ?? 0;
}

/** Pressure to refine an acupoint to its next rank. */
export function refineCost(state: GameState, point: string): number {
  const rank = refinedRank(state, point);
  if (rank >= REFINE_MAX) return 0;
  return Math.round(REFINE_COST_MULT * stageRequirement(REFINE_REALMS[rank], 0));
}

/** Why this acupoint cannot be refined now, or null. */
export function refineBlocker(state: GameState, point: string): string | null {
  if (!MINOR_BENEFITS[point]) return 'Nothing to refine there';
  if (!state.circulation.opened.includes(point)) return 'Open it first';
  const rank = refinedRank(state, point);
  if (rank >= REFINE_MAX) return 'Refined as far as it goes';
  if (state.player.realm < REFINE_REALMS[rank]) return `Rank ${rank + 1} opens at ${realmTitle(REFINE_REALMS[rank])}`;
  return null;
}

/** Begin refining an acupoint: a share of each lap's qi goes into it while no gate is under assault. */
export function startRefine(g: GameContext, point: string): boolean {
  const s = g.state;
  if (refineBlocker(s, point)) return false;
  if (s.gates.refining?.point === point) return true;
  setDownRefining(s);
  const kept = takeUp(s, point);
  g.log(kept > 0 ? `You take up refining ${ACUPOINTS[point].name} where you left it.` : `You begin refining ${ACUPOINTS[point].name}.`, 'info');
  return true;
}

export function cancelRefine(g: GameContext): void {
  setDownRefining(g.state);
  g.state.gates.refining = null;
}

/**
 * Pressure waiting at an acupoint you stopped refining or turned away from (Blackshard, 2026-11-27:
 * pressing another acupoint by accident threw away everything put into the first). Never more than
 * its next rank asks, and nothing once it is refined as far as it goes.
 */
export function keptPressure(state: GameState, point: string): number {
  const kept = state.gates.refineKept?.[point] ?? 0;
  return refinedRank(state, point) >= REFINE_MAX ? 0 : Math.max(0, Math.min(kept, refineCost(state, point)));
}

/** Leave what has been put into the acupoint being refined at that acupoint, to be taken up again. */
function setDownRefining(state: GameState): void {
  const r = state.gates.refining;
  if (!r || r.pressure <= 0) return;
  state.gates.refineKept = { ...(state.gates.refineKept ?? {}), [r.point]: r.pressure };
}

/** Adds qi to the acupoint being refined. A full rank is refined at once: refining never fails. */
export function addRefinePressure(g: GameContext, qi: number): number {
  const s = g.state;
  const r = s.gates.refining;
  if (!r || refineBlocker(s, r.point)) {
    setDownRefining(s);
    s.gates.refining = null;
    return 0;
  }
  const cost = refineCost(s, r.point);
  const used = Math.max(0, Math.min(cost - r.pressure, qi));
  r.pressure += used;
  if (r.pressure >= cost) {
    s.gates.refined = { ...(s.gates.refined ?? {}), [r.point]: refinedRank(s, r.point) + 1 };
    addStat(s, 'acupointsRefined');
    // It goes straight on to the next rank, as far as your realm allows (O_foR_LiL_olD: refining
    // stopped at every rank, and had to be started again each time).
    // With "least refined first" on, it goes on to whichever acupoint is furthest behind instead.
    const onward = s.gates.refineLowest ? lowestRefinable(s) : refineBlocker(s, r.point) ? null : r.point;
    const done = `${ACUPOINTS[r.point].name} is refined to rank ${refinedRank(s, r.point)}.`;
    s.gates.refining = null;
    if (onward) takeUp(s, onward);
    g.log(`${done}${!onward ? '' : onward === r.point ? ' The refining goes on to the next.' : ` The refining goes on to ${ACUPOINTS[onward].name}.`}`, 'success');
    g.invalidate();
  }
  return used;
}

/** Start on an acupoint from whatever was left in it. */
function takeUp(state: GameState, point: string): number {
  const kept = keptPressure(state, point);
  if (state.gates.refineKept) delete state.gates.refineKept[point];
  state.gates.refining = { point, pressure: kept };
  return kept;
}

/**
 * The open acupoint furthest behind that can be refined now: the lowest rank, and among equals the
 * first on the chart. Null when every one is refined as far as your realm allows.
 */
export function lowestRefinable(state: GameState): string | null {
  let best: string | null = null;
  for (const point of Object.keys(MINOR_BENEFITS)) {
    if (refineBlocker(state, point)) continue;
    if (best === null || refinedRank(state, point) < refinedRank(state, best)) best = point;
  }
  return best;
}

/**
 * "Least refined first" (Blackshard, 2026-11-27): after each rank the refining moves to the acupoint
 * furthest behind, instead of staying on the one you pressed until it is done. Switching it on
 * starts on that acupoint if nothing is being refined.
 */
export function setRefineLowest(g: GameContext, on: boolean): void {
  g.state.gates.refineLowest = on;
  if (on) tendRefining(g);
}

/**
 * With "least refined first" on and nothing being refined, begin on the acupoint furthest behind:
 * when it is switched on, and each lap after, so a newly opened acupoint or a new realm's ranks are
 * taken up without being asked.
 */
export function tendRefining(g: GameContext): void {
  const s = g.state;
  if (!s.gates.refineLowest || s.gates.refining) return;
  const point = lowestRefinable(s);
  if (point) startRefine(g, point);
}
