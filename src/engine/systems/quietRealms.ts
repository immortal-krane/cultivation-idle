import { ITEMS } from '../../data/items';
import { REALMS } from '../../data/realms';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { DAY_REAL_SEC } from '../../data/time';
import type { SkillActionDef } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { addItem, haveForCost } from './inventory';
import { atFullPeak } from './peak';
import { canPerform, completeAction, effectiveInterval } from './skills';

// A choice of its own in the three realms where the climb changes least (roadmap stage 59, release 4;
// the owner's choices, 2026-11-30): Core Formation, Spirit Severing and Void Refinement. Each is felt
// there and still pays later. None is needed.

// ── Steadying the core (the breakthrough into Core Formation) ──

/** The steadyings to choose from at Foundation's peak, in hours of meditation there, and what each adds to the core's score. */
export const CORE_STEADY_CHOICES: { hours: number; score: number }[] = [
  { hours: 1, score: 6 },
  { hours: 4, score: 15 },
];
export const CORE_REALM = 3;

/** Whether the core can be steadied now: at Foundation's full peak. */
export function coreSteadyOpen(state: GameState): boolean {
  return state.player.realm === CORE_REALM - 1 && atFullPeak(state);
}

/** Choose how long to steady the core before forming it: 0 forms it when ready. What was sat is kept. */
export function setCoreSteady(g: GameContext, hours: number): boolean {
  const s = g.state;
  if (s.player.realm !== CORE_REALM - 1) return false;
  if (hours !== 0 && !CORE_STEADY_CHOICES.some((c) => c.hours === hours)) return false;
  const sec = s.player.coreSteady?.sec ?? 0;
  // Forming it when ready keeps what was sat (hours 0), so changing your mind again picks it up.
  s.player.coreSteady = hours || sec > 0 ? { hours, sec } : null;
  g.invalidate();
  return true;
}

/** The steadying chosen, how far it has come, and whether it still holds the breakthrough back. */
export function coreSteadyNow(state: GameState): { hours: number; sec: number; need: number; done: boolean } | null {
  const c = state.player.coreSteady;
  if (!c || !c.hours || state.player.realm !== CORE_REALM - 1) return null;
  const need = c.hours * 3600;
  return { hours: c.hours, sec: c.sec, need, done: c.sec >= need };
}

/** Meditation at Foundation's full peak steadies the core, once a steadying is chosen. */
export function tickCoreSteady(g: GameContext, dt: number): void {
  const s = g.state;
  const c = s.player.coreSteady;
  if (!c || !c.hours || !coreSteadyOpen(s) || s.action?.type !== 'meditate' || dt <= 0) return;
  const need = c.hours * 3600;
  if (c.sec >= need) return;
  c.sec = Math.min(need, c.sec + dt);
  if (c.sec >= need) {
    g.log(`Your core is steadied: ${c.hours} ${c.hours === 1 ? 'hour' : 'hours'} at the peak, and it will form the finer for it.`, 'success');
    g.invalidate();
  }
}

/** What a finished steadying adds to the Golden Core's score (systems/cultivation.ts, coreScore). */
export function coreSteadyScore(state: GameState): number {
  const c = coreSteadyNow(state);
  if (!c?.done) return 0;
  return CORE_STEADY_CHOICES.find((x) => x.hours === c.hours)?.score ?? 0;
}

// ── A soul projection (from Spirit Severing) ──

export const PROJECTION_REALM = 5;
/** How fast a projection works, against your own hands. */
export const PROJECTION_PACE = 0.25;

/** What a projection may tend: gathering herbs, or a batch of pills. */
export function projectable(def: SkillActionDef): boolean {
  return def.skill === 'herbGathering' || def.skill === 'alchemy';
}

/** What every queued craft still needs of each item, and the reserves its jobs keep: what a projection may never spend. */
export function setAside(state: GameState): Record<string, number> {
  const out: Record<string, number> = {};
  for (const job of state.activityQueue) {
    if (job.kind !== 'craft') continue;
    const def = SKILL_ACTIONS[job.actionId];
    if (!def) continue;
    const runs = Math.max(0, job.qty - job.made);
    for (const i of def.inputs) out[i.itemId] = (out[i.itemId] ?? 0) + i.qty * runs + (job.keep ?? 0);
  }
  return out;
}

/** Why the projection cannot make one now, or null. */
export function projectionBlocker(state: GameState, def: SkillActionDef): string | null {
  const check = canPerform(state, def);
  if (!check.ok) return check.reason ?? 'It cannot be done now';
  const aside = setAside(state);
  const short = def.inputs.find((i) => haveForCost(state, i.itemId) - i.qty < (aside[i.itemId] ?? 0));
  if (short) return `${ITEMS[short.itemId]?.name ?? 'An ingredient'} is set aside for the queue`;
  return null;
}

export function setProjection(g: GameContext, actionId: string | null): boolean {
  const s = g.state;
  if (s.player.realm < PROJECTION_REALM) return false;
  if (actionId === null) {
    s.player.projection = null;
    g.invalidate();
    return true;
  }
  const def = SKILL_ACTIONS[actionId];
  if (!def || !projectable(def) || !canPerform(s, def).ok) return false;
  s.player.projection = { actionId, progress: 0 };
  g.log(`Your soul steps out beside you, and turns to ${def.name} while you fight.`, 'info');
  g.invalidate();
  return true;
}

function fighting(state: GameState): boolean {
  const t = state.action?.type;
  return t === 'combat' || t === 'dungeon' || t === 'invasion';
}

/** While you fight, the projection works its job at a quarter pace, never spending what the queue has set aside. */
export function tickProjection(g: GameContext, dt: number): void {
  const s = g.state;
  const pr = s.player.projection;
  if (!pr || s.player.realm < PROJECTION_REALM || !fighting(s) || dt <= 0) return;
  const def = SKILL_ACTIONS[pr.actionId];
  if (!def) {
    s.player.projection = null;
    return;
  }
  pr.progress += dt * PROJECTION_PACE;
  const interval = effectiveInterval(g, def);
  // A long catch-up works through every finished one, never more than its time allows.
  for (let n = 0; pr.progress >= interval && n < 10_000; n++) {
    pr.progress -= interval;
    if (projectionBlocker(s, def)) {
      pr.progress = 0;
      return;
    }
    completeAction(g, def);
  }
}

// ── A disciple's duty (from Void Refinement) ──

export const DUTY_REALM = 6;
/** How much harder your sect's gate holds with a disciple guarding its ward. */
export const WARD_SHARE = 0.15;
/** How many hauls a gathering disciple brings each day. */
export const GATHER_HAULS = 3;

export function dutyBlocker(state: GameState, uid: number, kind: 'ward' | 'gather'): string | null {
  if (state.player.realm < DUTY_REALM) return `A disciple can be set to a duty from ${REALMS[DUTY_REALM].name}.`;
  if (!state.lineage.disciples.some((d) => d.uid === uid)) return 'Choose a disciple of your own.';
  if (kind === 'ward' && !state.ownSect.founded) return 'Only a sect of your own has a ward to guard.';
  return null;
}

export function setLineageDuty(g: GameContext, uid: number | null, kind: 'ward' | 'gather' = 'gather'): boolean {
  const s = g.state;
  if (uid === null) {
    s.player.duty = null;
    g.invalidate();
    return true;
  }
  if (dutyBlocker(s, uid, kind)) return false;
  const d = s.lineage.disciples.find((x) => x.uid === uid)!;
  s.player.duty = { uid, kind, day: Math.floor(s.time.worldSec / DAY_REAL_SEC) };
  g.log(kind === 'ward' ? `${d.name} takes up the watch over your sect's ward.` : `${d.name} goes out to gather before anyone else can.`, 'info');
  g.invalidate();
  return true;
}

/** The disciple on duty, if they are still yours. */
export function dutyDisciple(state: GameState) {
  const duty = state.player.duty;
  return duty ? (state.lineage.disciples.find((d) => d.uid === duty.uid) ?? null) : null;
}

/** What a disciple guarding the ward adds to your sect's gate (systems/ownSect.ts, sectDefence). */
export function wardMult(state: GameState): number {
  return state.player.duty?.kind === 'ward' && state.player.realm >= DUTY_REALM && dutyDisciple(state) ? 1 + WARD_SHARE : 1;
}

/** The finest herbs your disciple can bring: the highest herb gathering you could do yourself, here. */
function bestHerbs(state: GameState): SkillActionDef | null {
  const herbs = Object.values(SKILL_ACTIONS).filter((a) => a.skill === 'herbGathering' && canPerform(state, a).ok);
  return herbs.sort((a, b) => b.level - a.level)[0] ?? null;
}

/** Each in-game day, a gathering disciple brings back a few hauls of the finest herbs you could gather here. */
export function tickDuty(g: GameContext): void {
  const s = g.state;
  const duty = s.player.duty;
  if (!duty) return;
  const d = dutyDisciple(s);
  if (!d) {
    s.player.duty = null;
    return;
  }
  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  if (today <= duty.day) return;
  const days = Math.min(30, today - duty.day);
  duty.day = today;
  if (duty.kind !== 'gather' || s.player.realm < DUTY_REALM) return;
  const def = bestHerbs(s);
  if (!def) return;
  const got: string[] = [];
  for (const out of def.outputs) {
    if (out.chance !== undefined) continue;
    const qty = out.qty * GATHER_HAULS * days;
    addItem(s, out.itemId, qty);
    got.push(`${qty} ${ITEMS[out.itemId]?.name ?? out.itemId}`);
  }
  if (got.length) g.log(`${d.name} comes back from gathering with ${got.join(' and ')}.`, 'loot');
}

export function dutyName(kind: 'ward' | 'gather'): string {
  return kind === 'ward' ? 'Guard the mountain ward' : `Gather ${SKILLS.herbGathering.name.toLowerCase()} before anyone else`;
}
