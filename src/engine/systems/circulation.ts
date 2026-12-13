import { scarSec } from './imprintBody';
import {
  ACUPOINT_COST_ESCALATION,
  ACUPOINT_COST_FRACTION,
  ACUPOINTS,
  ASSAULT_DIVERT,
  acupointTier,
  CYCLE_BASE_SEC,
  MISGUIDE_TURBULENCE,
  PACES,
  RESONANCE_BONUS,
  RESONANCE_MAX,
  RESONANCE_PURITY,
  RESONANCE_TURBULENCE,
  RESONANCE_WINDOW,
  TOUCH_GRACE,
  ROUTES,
  TURBULENCE_DECAY_PER_SEC,
  type PaceId,
  type RouteDef,
} from '../../data/cycles';
import { MANUALS } from '../../data/manuals';
import { REALMS, realmStageName, stageRequirement } from '../../data/realms';
import { addStat, type GameContext, type GameState } from '../state';
import { cultivationRate } from './cultivation';
import { onBaseSteadied, onStageSettled, temperRoot, tideTick, twinTick } from './namedRoots';
import { daoForElement, feedDaos, gainInsight } from './dao';
import { calendar } from './time';
import { DAY_DAOS, NIGHT_DAOS, REGION_DAOS } from '../../data/daos';
import { addPressure, addRefinePressure, tendRefining } from './gates';
import { addPerfection, addPush } from './peak';

export const UNSETTLED_BUFF_ID = 'unsettledRealm';
export const FORCE_ADVANCE_MIN_STABILITY = 50;
export const PERMANENT_SEC = 1e12;

/** Each stage of a realm from Core Formation up is harder on the meridians than the last: more turbulence a lap. */
export const STAGE_STRAIN_PER_STAGE = 0.15;
export function stageStrain(state: GameState): number {
  return state.player.realm >= 3 ? 1 + STAGE_STRAIN_PER_STAGE * state.player.stage : 1;
}

export function routeDef(id: string): RouteDef {
  return ROUTES.find((r) => r.id === id) ?? ROUTES[0];
}

export function availableRoutes(state: GameState): RouteDef[] {
  return ROUTES.filter((r) => r.realmReq <= state.player.realm);
}

/** Minor acupoints grow harder to open the more of them you have already opened. */
export function acupointCost(state: GameState, pointId: string): number {
  const openedMinor = state.circulation.opened.filter((p) => p !== 'qihai').length;
  return Math.round(ACUPOINT_COST_FRACTION * stageRequirement(acupointTier(pointId), 0) * (1 + ACUPOINT_COST_ESCALATION * openedMinor));
}

/** Index of the first unopened acupoint on the active route, or -1 if the route is clear. */
export function firstBlockedIndex(state: GameState): number {
  const route = routeDef(state.circulation.route);
  return route.points.findIndex((p) => !state.circulation.opened.includes(p));
}

export function lapSeconds(state: GameState): number {
  const route = routeDef(state.circulation.route);
  return (CYCLE_BASE_SEC * Math.sqrt(route.points.length / 8)) / PACES[state.circulation.pace].speed;
}

/** Qi produced by one full lap at the current pace (faster pace = same qi per lap, more laps). */
export function qiPerLap(g: GameContext): number {
  const s = g.state;
  const route = routeDef(s.circulation.route);
  const steadyLap = CYCLE_BASE_SEC * Math.sqrt(route.points.length / 8);
  return cultivationRate(s, g.mods()).total * steadyLap * route.yield * (1 + s.circulation.resonance);
}

export function stabilityPerLap(g: GameContext): number {
  const s = g.state;
  const c = s.circulation;
  const route = routeDef(c.route);
  const base = 100 / (18 + 6 * s.player.realm);
  const settle = c.phase === 'settle' ? 0.5 : 1;
  return base * route.stability * PACES[c.pace].stability * (0.75 + s.player.daoHeart / 200) * (1 + g.mods().stabilityPct / 100) * settle;
}

export function purityCap(g: GameContext): number {
  return Math.max(10, 100 + g.mods().purityCapFlat - 5 * g.state.circulation.flaws);
}

export function isLastStage(state: GameState): boolean {
  return state.player.stage === REALMS[state.player.realm].stageNames.length - 1;
}

export function addCultivatedQi(g: GameContext, qi: number): void {
  const s = g.state;
  const c = s.circulation;
  // At a full peak, qi goes toward the step past it once that is found (roadmap stage 59, systems/peak.ts).
  if (c.phase === 'stabilize' && isLastStage(s) && c.stability >= 100) {
    addPerfection(g, qi);
    return;
  }
  if (c.phase !== 'accumulate' || qi <= 0) return;
  const req = stageRequirement(s.player.realm, s.player.stage);
  const added = Math.min(qi, req - s.player.cultivation);
  s.player.cultivation += added;
  addStat(s, 'qiCultivated', added);
  if (s.player.cultivation >= req) {
    s.player.cultivation = req;
    c.phase = 'stabilize';
    c.stability = 0;
    g.log(
      isLastStage(s)
        ? `${realmStageName(s.player.realm, s.player.stage)} is full. Stabilize your base before attempting a breakthrough.`
        : `Your qi fills ${REALMS[s.player.realm].stageNames[s.player.stage]}. Stabilize your base to advance.`,
      'info',
    );
  }
}

function advanceStage(g: GameContext): void {
  const s = g.state;
  const c = s.circulation;
  if (isLastStage(s)) {
    c.stability = 100;
    onBaseSteadied(g);
    return;
  }
  s.player.stage++;
  // One toward a Chaos Root, under the Five Elements Sutra (systems/namedRoots.ts).
  onStageSettled(g);
  s.player.cultivation = 0;
  c.phase = 'accumulate';
  c.stability = 0;
  g.log(`Your base holds firm. You advance to ${realmStageName(s.player.realm, s.player.stage)}.`, 'realm');
  g.invalidate();
}

export function addStability(g: GameContext, amount: number): void {
  const c = g.state.circulation;
  if (c.phase === 'accumulate' || amount <= 0) return;
  // At a full peak, what more you steady goes into pushing past the goal (roadmap stage 59, systems/peak.ts).
  if (c.phase === 'stabilize' && isLastStage(g.state) && c.stability >= 100) {
    addPush(g, amount);
    return;
  }
  c.stability = Math.min(100, c.stability + amount);
  if (c.stability < 100) return;
  if (c.phase === 'settle') {
    c.phase = 'accumulate';
    c.stability = 0;
    g.state.buffs = g.state.buffs.filter((b) => b.id !== UNSETTLED_BUFF_ID);
    onBaseSteadied(g);
    g.log(`Your new realm settles. Qi may gather once more.`, 'success');
    g.invalidate();
  } else {
    advanceStage(g);
  }
}

export function canForceAdvance(state: GameState): boolean {
  const c = state.circulation;
  return c.phase === 'stabilize' && !isLastStage(state) && c.stability >= FORCE_ADVANCE_MIN_STABILITY && c.stability < 100;
}

export function forceAdvance(g: GameContext): boolean {
  const s = g.state;
  if (!canForceAdvance(s)) return false;
  s.circulation.flaws++;
  s.circulation.purity = Math.min(s.circulation.purity, purityCap(g));
  g.log(`You force your way forward on an unsteady base. (Foundation Flaws: ${s.circulation.flaws})`, 'warning');
  advanceStage(g);
  return true;
}

export function triggerDeviation(g: GameContext, reason: string): void {
  const s = g.state;
  const c = s.circulation;
  s.buffs = s.buffs.filter((b) => b.id !== 'qiDeviation');
  s.buffs.push({
    id: 'qiDeviation', name: 'Qi Deviation', kind: 'injury', remainingSec: scarSec(s, 'qiDeviation', 1800),
    modifiers: [{ key: 'cultivationPct', value: -30 }, { key: 'attackPct', value: -20 }],
  });
  c.turbulence = 40;
  c.lapProgress = 0;
  c.resonance = 0;
  c.guided = [];
  s.player.daoHeart = Math.max(0, s.player.daoHeart - 2);
  s.player.deviations++;
  addStat(s, 'deviations');
  g.log(`${reason} Your qi runs wild. Qi Deviation!`, 'danger');
  g.invalidate();
}

export function addTurbulence(g: GameContext, amount: number): void {
  const c = g.state.circulation;
  c.turbulence = Math.max(0, c.turbulence + amount);
  if (c.turbulence >= 100) triggerDeviation(g, 'Turbulent qi tears through your meridians.');
}

/**
 * How long, meditating as you are now, until the next thing on the base: a new realm settled, the
 * next level (its qi gathered and its base stabilised), or the last level ready for a breakthrough.
 * Whole laps, at the qi and stability a lap gives now, with what an assault on a gate diverts taken
 * off. Null while a blocked acupoint holds the route (that is a different wait), or if nothing moves.
 */
export function timeToNext(g: GameContext): { what: 'settled' | 'level' | 'breakthrough'; sec: number } | null {
  const s = g.state;
  const c = s.circulation;
  if (firstBlockedIndex(s) >= 0) return null;
  const lap = lapSeconds(s);
  const stab = stabilityPerLap(g);
  if (stab <= 0) return null;
  const lapsFor = (stability: number) => Math.ceil(Math.max(0, 100 - stability) / stab);
  if (c.phase === 'settle') return { what: 'settled', sec: lapsFor(c.stability) * lap };
  const what = isLastStage(s) ? 'breakthrough' : 'level';
  if (c.phase === 'stabilize') return c.stability >= 100 ? null : { what, sec: lapsFor(c.stability) * lap };
  const lapQi = qiPerLap(g) * (s.gates.assault ? 1 - ASSAULT_DIVERT : 1);
  if (lapQi <= 0) return null;
  const left = Math.max(0, stageRequirement(s.player.realm, s.player.stage) - s.player.cultivation);
  return { what, sec: (Math.ceil(left / lapQi) + lapsFor(0)) * lap };
}

function completeLap(g: GameContext): void {
  const s = g.state;
  const c = s.circulation;
  const route = routeDef(c.route);
  const pace = PACES[c.pace];
  const blocked = firstBlockedIndex(s);
  let lapQi = qiPerLap(g);
  // A gate under assault takes its share; failing that, an acupoint being refined does.
  if (s.gates.assault) lapQi -= addPressure(g, lapQi * ASSAULT_DIVERT);
  else {
    tendRefining(g);
    if (s.gates.refining) lapQi -= addRefinePressure(g, lapQi * ASSAULT_DIVERT);
  }

  if (blocked >= 0) {
    const point = route.points[blocked];
    addCultivatedQi(g, lapQi * (blocked / route.points.length) * 0.5);
    c.openingProgress[point] = (c.openingProgress[point] ?? 0) + lapQi * 0.5;
    if (c.openingProgress[point] >= acupointCost(s, point)) {
      c.opened.push(point);
      delete c.openingProgress[point];
      // A minor acupoint gives its bonus at once (MINOR_BENEFITS), not at the next unrelated change.
      g.invalidate();
      g.log(`Qi bursts through ${ACUPOINTS[point].name} (${ACUPOINTS[point].meaning}).`, 'success');
      addStat(s, 'acupointsOpened');
    }
    addStability(g, stabilityPerLap(g) * 0.5);
  } else {
    addCultivatedQi(g, lapQi);
    addStability(g, stabilityPerLap(g));
  }

  c.purity = Math.max(0, Math.min(purityCap(g), c.purity + pace.purity + (route.purity ?? 0)));
  addStat(s, 'cycles');
  const manual = MANUALS[s.player.manual];
  const dao = daoForElement(manual?.element);
  if (dao) gainInsight(g, dao, lapSeconds(s) * 0.05);
  // A manual of several elements teaches each of their Daos, the same insight shared among them:
  // it taught none, so a root of many elements learned no Dao from its own method (Xie Yang, 2026-12-05).
  else if (manual?.elements?.length) feedDaos(g, manual.elements.map((e) => daoForElement(e)).filter((d): d is NonNullable<typeof d> => d !== null), lapSeconds(s) * 0.05);
  // Where you sit, and the hour, teach their own Daos (data/daos.ts): Frostpeak's ice and snow, the
  // sun's by day and the moon's by night.
  feedDaos(g, REGION_DAOS[s.map.regionId] ?? [], lapSeconds(s) * 0.02);
  const hour = calendar(s).hour;
  feedDaos(g, hour >= 6 && hour < 18 ? DAY_DAOS : NIGHT_DAOS, lapSeconds(s) * 0.02);

  c.resonance = 0;
  c.guided = [];
  addTurbulence(g, route.turbulence * pace.turbulence * (blocked >= 0 ? 1.5 : 1) * stageStrain(s));
}

export function tickCirculation(g: GameContext, dt: number): void {
  const s = g.state;
  const c = s.circulation;
  const decay = TURBULENCE_DECAY_PER_SEC * (0.5 + s.player.daoHeart / 100) * (1 + g.mods().turbulenceDecayPct / 100);
  c.turbulence = Math.max(0, c.turbulence - decay * dt);
  if (s.action?.type !== 'meditate') return;
  // Under the Five Elements Sutra, meditation tempers the weakest element (systems/namedRoots.ts).
  temperRoot(g, dt);
  // A Yin–Yang Twin Root leans to the side it is kept on.
  twinTick(g, dt);
  // Toward a Tidal Root, under the Moon-Tide Classic.
  tideTick(g, dt);

  c.lapProgress += dt / lapSeconds(s);
  while (c.lapProgress >= 1 && s.action?.type === 'meditate') {
    c.lapProgress -= 1;
    completeLap(g);
  }
}

export type GuideResult =
  | { result: 'resonance'; point: string }
  | { result: 'miss' }
  | { result: 'blocked' }
  | { result: 'none' };

/** Active play: press Guide as the pulse reaches an acupoint. A touch has a little more grace. */
export function guideQi(g: GameContext, touch = false): GuideResult {
  const s = g.state;
  const c = s.circulation;
  if (s.action?.type !== 'meditate') return { result: 'none' };
  if (firstBlockedIndex(s) >= 0) return { result: 'blocked' };

  const route = routeDef(c.route);
  const n = route.points.length;
  const pos = c.lapProgress * n;
  const nearest = Math.round(pos);
  if (nearest === 0 || c.guided.includes(nearest)) return { result: 'none' };
  c.guided.push(nearest);

  if (Math.abs(pos - nearest) <= RESONANCE_WINDOW + (touch ? TOUCH_GRACE : 0)) {
    c.resonance = Math.min(RESONANCE_MAX, c.resonance + RESONANCE_BONUS);
    c.turbulence = Math.max(0, c.turbulence + RESONANCE_TURBULENCE);
    c.purity = Math.min(purityCap(g), c.purity + RESONANCE_PURITY);
    addStat(s, 'resonances');
    return { result: 'resonance', point: route.points[nearest % n] };
  }
  addTurbulence(g, MISGUIDE_TURBULENCE);
  addStat(s, 'misguides');
  return { result: 'miss' };
}

export function setRoute(g: GameContext, routeId: string): boolean {
  const s = g.state;
  const route = ROUTES.find((r) => r.id === routeId);
  if (!route || route.realmReq > s.player.realm) return false;
  s.circulation.route = routeId;
  s.circulation.lapProgress = 0;
  s.circulation.resonance = 0;
  s.circulation.guided = [];
  return true;
}

export function setPace(g: GameContext, pace: PaceId): void {
  // An unknown pace would stop circulation for the session (lapSeconds reads its speed).
  if (!PACES[pace]) return;
  g.state.circulation.pace = pace;
}
