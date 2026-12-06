import { BODY_METHOD_BY } from '../../data/bodyMethods';
import {
  ANSWER_FOR,
  FRAME_BLOWS,
  FRAME_BLOW_SHARE,
  FRAME_BLOW_SPREAD,
  FRAME_EASED,
  FRAME_FAIL_INJURY_SEC,
  LANTERN_CLARITY_DIV,
  LANTERN_CLARITY_NEED,
  LANTERN_EASED,
  LANTERN_FAIL_CLARITY,
  LANTERN_MAX,
  LANTERN_RIGHT,
  LANTERN_WRONG,
  RECAST_BASE,
  RECAST_EASED,
  RECAST_MAX,
  RECAST_PURITY_DIV,
  RECAST_QI_SHARE,
  RECASTS_PER_TRIAL,
  ROUTE_BY_ID,
  ROUTE_TRIALS,
  ROUTES,
  type DemonTrick,
  type LanternAnswer,
  type RouteDef,
  type RouteId,
  type RouteRoad,
} from '../../data/routes';
import type { Modifier } from '../../data/types';
import type { ModifierSource } from '../modifiers';
import { nextFloat, randInt } from '../rng';
import type { GameContext, GameState, RouteRun } from '../state';
import { amount } from '../numText';
import { currentRequirement } from './cultivation';
import { nextRoadRealm } from './bodyRoad';

/**
 * Routes (roadmap stage 64, data/routes.ts). The rules, in one place:
 * - **Found** once, through three clues counted from things done after the road has come far enough
 *   (`legacy.routes.clues`), and kept in Legacy for every life after.
 * - **Committed** in a life as its own action, one route a road a life. While it is under way its
 *   road's next breakthrough waits (`roadHeld`). Suspending it lets the road go on; resuming takes the
 *   trials up again where they were. Realms gained meanwhile change only what a trial asks (a
 *   recasting's qi, the Frame's road boss), never what was passed.
 * - **Finished** once a life: the life reward and the signature art for the rest of it, and the first
 *   time ever, the rebirth benefit in every later life (`legacy.routes.done`, the life it came in).
 * - A new life starts with no route under way: `routes` is this life's, and rebirth starts it empty.
 */

// ── Where things stand ───────────────────────────────────────────────

export function legacyRoutes(state: GameState) {
  state.legacy.routes ??= { found: [], done: {}, clues: {} };
  return state.legacy.routes;
}

export function routeRun(state: GameState, id: RouteId): RouteRun | null {
  return state.routes?.[id] ?? null;
}

/** Whether the route's road has come far enough for its clues to count, and for it to be committed. */
export function roadReady(state: GameState, def: RouteDef): boolean {
  if (def.road === 'qi') return state.player.realm >= 4;
  if (def.road === 'body') return (state.bodyRoad?.realm ?? 0) >= 8;
  return state.soul.rank >= 6;
}

export function routeFound(state: GameState, id: RouteId): boolean {
  return state.legacy.routes?.found.includes(id) ?? false;
}

/** The route under way on a road (not suspended), or null: that road's next breakthrough waits for it. */
export function roadHeld(state: GameState, road: RouteRoad): RouteDef | null {
  for (const def of ROUTES) if (def.road === road && state.routes?.[def.id]?.status === 'active') return def;
  return null;
}

/** Said where a road's breakthrough is refused while its route is under way (no full stop: it is set into lists). */
export function heldText(def: RouteDef): string {
  return `${def.name} is under way: finish its trials, or set it aside on the Legacy page`;
}

export function finishedThisLife(state: GameState, id: RouteId): boolean {
  return state.routes?.[id]?.status === 'done';
}

/** The next clue for a route not yet found, with how many are done: what to do next. */
export function nextClue(state: GameState, def: RouteDef): { step: number; text: string; waiting: boolean } | null {
  if (routeFound(state, def.id)) return null;
  const step = state.legacy.routes?.clues[def.id]?.step ?? 0;
  return { step, text: def.clues[Math.min(step, 2)].text, waiting: !roadReady(state, def) };
}

/**
 * A clue nothing left in this life can give, which counts as followed: a Body Road trial once the road
 * has no trial left to pass (walked to its end, or its next realm not yet in the game). A player whose
 * road was finished before the routes came could never find the Unbroken Frame (Haru, 2026-12-05).
 */
function clueOutOfReach(state: GameState, stat: string): boolean {
  if (stat !== 'temperingTrials') return false;
  const next = nextRoadRealm(state);
  return !next || !next.open;
}

/**
 * Count the clues: each is something done after its road has come far enough, measured from the
 * stat's value when that clue began. Cheap: three routes, one number each.
 */
export function tickRoutes(g: GameContext): void {
  const s = g.state;
  if (!s.created) return;
  for (const def of ROUTES) {
    if (routeFound(s, def.id) || !roadReady(s, def)) continue;
    const lr = legacyRoutes(s);
    const clue = (lr.clues[def.id] ??= { step: 0, from: s.stats[def.clues[0].stat] ?? 0 });
    const now = s.stats[def.clues[clue.step].stat] ?? 0;
    // A stat read lower than where the clue began (an old save) starts the clue again from here.
    if (now < clue.from) clue.from = now;
    if (now <= clue.from && !clueOutOfReach(s, def.clues[clue.step].stat)) continue;
    clue.step++;
    if (clue.step >= def.clues.length) {
      lr.found.push(def.id);
      delete lr.clues[def.id];
      g.log(`🧭 The last clue falls into place: ${def.name} is found. It is kept in your Legacy, for this life and every one after.`, 'realm');
    } else {
      clue.from = s.stats[def.clues[clue.step].stat] ?? 0;
      g.log(`🧭 A clue to ${def.name}. Next: ${def.clues[clue.step].text}`, 'info');
    }
    g.invalidate();
  }
}

// ── Committing, suspending, resuming ────────────────────────────────

export function commitBlocker(state: GameState, id: RouteId): string | null {
  const def = ROUTE_BY_ID[id];
  if (!def) return 'No such route.';
  if (!routeFound(state, id)) return 'Not found yet. Follow its clues.';
  if (!roadReady(state, def)) return `It can be taken up from ${def.opens}.`;
  const run = routeRun(state, id);
  if (run?.status === 'done') return 'Finished in this life.';
  if (run) return 'Already taken up in this life.';
  const other = ROUTES.find((r) => r.road === def.road && r.id !== id && state.routes?.[r.id]);
  if (other) return `This life already walks ${other.name} on that road.`;
  return null;
}

export function commitRoute(g: GameContext, id: RouteId): boolean {
  const s = g.state;
  if (commitBlocker(s, id)) return false;
  s.routes ??= {};
  const run: RouteRun = { status: 'active', trial: 0, step: 0 };
  // The Lantern's three rooms each hold one trick, in an order drawn now and kept.
  if (id === 'dreamingLantern') {
    const tricks: DemonTrick[] = ['copies', 'hides', 'splits'];
    for (let i = tricks.length - 1; i > 0; i--) {
      const j = randInt(s.rng, 0, i);
      [tricks[i], tricks[j]] = [tricks[j], tricks[i]];
    }
    run.demons = tricks;
  }
  s.routes[id] = run;
  g.log(`🧭 You take up ${ROUTE_BY_ID[id].name}. Its road's next breakthrough waits until it is done, or you set it aside.`, 'realm');
  g.invalidate();
  return true;
}

export function suspendRoute(g: GameContext, id: RouteId): boolean {
  const run = routeRun(g.state, id);
  if (run?.status !== 'active') return false;
  run.status = 'suspended';
  g.log(`🧭 ${ROUTE_BY_ID[id].name} is set aside. What is passed is kept; the road goes on meanwhile.`, 'info');
  g.invalidate();
  return true;
}

export function resumeRoute(g: GameContext, id: RouteId): boolean {
  const run = routeRun(g.state, id);
  if (run?.status !== 'suspended') return false;
  run.status = 'active';
  g.log(`🧭 ${ROUTE_BY_ID[id].name} is taken up again where it was left.`, 'info');
  g.invalidate();
  return true;
}

/** Why the next trial step cannot be tried now, or null. */
export function stepBlocker(g: GameContext, id: RouteId): string | null {
  const s = g.state;
  const run = routeRun(s, id);
  if (!run) return 'Not taken up.';
  if (run.status === 'done') return 'Finished.';
  if (run.status === 'suspended') return 'Set aside. Resume it first.';
  if (id === 'nineTurnCore') {
    const cost = recastCost(s);
    if (s.player.cultivation < cost) return `A recasting spends ${amount(cost)} of the qi cultivated in this stage; it holds ${amount(Math.floor(s.player.cultivation))}.`;
  }
  if (id === 'unbrokenFrame') {
    if (s.combat) return 'Finish the fight you are in first.';
    if (s.bodyRoad.injurySec > 0) return 'The Body Road is still injured.';
  }
  if (id === 'dreamingLantern' && s.soul.clarity < LANTERN_CLARITY_NEED) return `Clarity ${Math.floor(s.soul.clarity)} of ${LANTERN_CLARITY_NEED}: steady the soul first.`;
  return null;
}

function advance(g: GameContext, id: RouteId, perTrial: number): void {
  const run = routeRun(g.state, id)!;
  run.step++;
  if (run.step >= perTrial) {
    run.step = 0;
    run.trial++;
    if (run.trial >= ROUTE_TRIALS) finish(g, id);
    else g.log(`🧭 ${ROUTE_BY_ID[id].trials[run.trial - 1]} is passed. It is kept, whatever comes next.`, 'success');
  }
}

/** Award what finishing gives, once a life; the rebirth benefit once ever. */
function finish(g: GameContext, id: RouteId): void {
  const s = g.state;
  const def = ROUTE_BY_ID[id];
  const run = routeRun(s, id)!;
  run.status = 'done';
  run.trial = ROUTE_TRIALS;
  run.step = 0;
  const lr = legacyRoutes(s);
  const first = lr.done[id] === undefined;
  if (first) lr.done[id] = s.legacy.lives;
  g.log(`🧭 ${def.name} is finished. ${def.lifeReward} ${def.art.name} is yours for this life.${first ? ` ${def.rebirth}` : ''}`, 'realm');
  g.invalidate();
}

/** Whether the manual or method held is one that eases this route (never needed). */
export function easedBy(def: RouteDef, held: string | null | undefined): boolean {
  return !!held && Array.isArray(def.eases) && def.eases.includes(held);
}

// ── The Nine-Turn Core ───────────────────────────────────────────────

/** The qi one recasting spends, from the qi cultivated in the stage under way: a share of what the stage asks for. */
export function recastCost(state: GameState): number {
  return Math.round(currentRequirement(state) * RECAST_QI_SHARE);
}

export function recastChance(state: GameState): number {
  const eased = easedBy(ROUTE_BY_ID.nineTurnCore, state.player.manual) ? RECAST_EASED : 0;
  return Math.min(RECAST_MAX, RECAST_BASE + state.circulation.purity / RECAST_PURITY_DIV + eased);
}

/** The turns cast so far this life (each raises the purity cap by one). */
export function turnsCast(state: GameState): number {
  const run = routeRun(state, 'nineTurnCore');
  if (!run) return 0;
  return run.status === 'done' ? ROUTE_TRIALS * RECASTS_PER_TRIAL : run.trial * RECASTS_PER_TRIAL + run.step;
}

export function recast(g: GameContext): { ok: boolean; cost: number } | null {
  const s = g.state;
  if (stepBlocker(g, 'nineTurnCore')) return null;
  const cost = recastCost(s);
  const chanceOf = recastChance(s);
  // Spent from the qi cultivated in the stage under way: a stage it takes below full fills, and steadies, again.
  s.player.cultivation -= cost;
  if (s.circulation.phase === 'stabilize') s.circulation.phase = 'accumulate';
  const run = routeRun(s, 'nineTurnCore')!;
  const ok = nextFloat(s.rng) < chanceOf;
  if (ok) {
    advance(g, 'nineTurnCore', RECASTS_PER_TRIAL);
    if (run.status !== 'done' && run.step > 0) g.log(`🧭 The core melts and sets again, purer: turn ${turnsCast(s)} of 9.`, 'success');
  } else {
    const lost = run.step;
    run.step = 0;
    g.log(`🧭 The recasting cracks. ${amount(cost)} qi is gone${lost ? `, and the ${lost} ${lost === 1 ? 'turn' : 'turns'} of this trial with it` : ''}.`, 'warning');
  }
  g.invalidate();
  return { ok, cost };
}

// ── The Unbroken Frame ───────────────────────────────────────────────

export function frameEased(state: GameState): boolean {
  const m = state.bodyMethod ? BODY_METHOD_BY[state.bodyMethod] : null;
  return m?.own?.style === 'guard';
}

/** Stand the current trial's blows: true if you are on your feet after the last. Unhealed, unanswered; hp is a share of your vitality. */
export function standFrame(g: GameContext): { stood: boolean; blows: number; of: number } | null {
  const s = g.state;
  if (stepBlocker(g, 'unbrokenFrame')) return null;
  const run = routeRun(s, 'unbrokenFrame')!;
  const of = FRAME_BLOWS[run.trial];
  // Each blow a share of your vitality, between half and half again of FRAME_BLOW_SHARE; a guard method softens it.
  const soft = frameEased(s) ? 1 - FRAME_EASED : 1;
  let hp = 1;
  let blows = 0;
  while (blows < of && hp > 0) {
    hp -= FRAME_BLOW_SHARE[run.trial] * (1 - FRAME_BLOW_SPREAD + 2 * FRAME_BLOW_SPREAD * nextFloat(s.rng)) * soft;
    blows++;
  }
  const stood = hp > 0;
  if (stood) {
    advance(g, 'unbrokenFrame', 1);
  } else {
    s.bodyRoad.injurySec = FRAME_FAIL_INJURY_SEC;
    s.bodyRoad.injuryFullSec = FRAME_FAIL_INJURY_SEC;
    g.log(`🧭 You fall on the ${ordinal(blows)} blow of ${of}. The Body Road is injured for ${FRAME_FAIL_INJURY_SEC / 3600} hours.`, 'warning');
  }
  g.invalidate();
  return { stood, blows, of };
}

const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;

/** The Frame (the route's life reward): once a fight, the first blow that would end you leaves you at 1. */
export function frameHolds(state: GameState): boolean {
  return finishedThisLife(state, 'unbrokenFrame');
}

// ── The Lantern ─────────────────────────────────────────────────────

/** The trick of the room you are at: its tell is shown before you answer. */
export function roomDemon(state: GameState): DemonTrick | null {
  const run = routeRun(state, 'dreamingLantern');
  if (!run || run.status === 'done' || !run.demons) return null;
  return run.demons[run.trial] ?? null;
}

export function lanternChance(state: GameState, answer: LanternAnswer): number {
  const trick = roomDemon(state);
  if (!trick) return 0;
  if (ANSWER_FOR[trick] !== answer) return LANTERN_WRONG;
  const eased = easedBy(ROUTE_BY_ID.dreamingLantern, state.soul.method) ? LANTERN_EASED : 0;
  return Math.min(LANTERN_MAX, LANTERN_RIGHT + state.soul.clarity / LANTERN_CLARITY_DIV + eased);
}

export function descend(g: GameContext, answer: LanternAnswer): { lit: boolean; trick: DemonTrick } | null {
  const s = g.state;
  if (stepBlocker(g, 'dreamingLantern')) return null;
  const trick = roomDemon(s);
  if (!trick) return null;
  const lit = nextFloat(s.rng) < lanternChance(s, answer);
  if (lit) advance(g, 'dreamingLantern', 1);
  else {
    s.soul.clarity = Math.max(0, s.soul.clarity - LANTERN_FAIL_CLARITY);
    g.log(`🧭 The demon that ${trick} has the better of you. The room stays dark, and Clarity falls by ${LANTERN_FAIL_CLARITY}.`, 'warning');
  }
  g.invalidate();
  return { lit, trick };
}

// ── What it gives ────────────────────────────────────────────────────

/** The life rewards of routes finished this life, the turns cast so far, and the rebirth benefits of routes finished in an earlier life. */
export function routeModifierSources(state: GameState): ModifierSource[] {
  const out: ModifierSource[] = [];
  const turns = turnsCast(state);
  if (turns > 0) out.push({ source: `The Nine-Turn Core (${turns} of 9 turns)`, modifiers: [{ key: 'purityCapFlat', value: turns }] });
  const done = state.legacy.routes?.done ?? {};
  for (const def of ROUTES) {
    if (finishedThisLife(state, def.id) && def.lifeMods.length) out.push({ source: `${def.name} (finished)`, modifiers: def.lifeMods });
    const life = done[def.id];
    if (life !== undefined && life < state.legacy.lives) out.push({ source: `${def.name} (a past life)`, modifiers: def.rebirthMods as Modifier[] });
  }
  return out;
}
