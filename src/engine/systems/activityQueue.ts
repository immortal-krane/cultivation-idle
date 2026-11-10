import { CRAFT_JOB_MAX } from '../../data/crafting';
import { MONSTERS, REGIONS } from '../../data/combat';
import { DAOS, type DaoId } from '../../data/daos';
import { SKILL_ACTIONS } from '../../data/skills';
import { roomFor } from '../supporter';
import type { ActionState, GameContext, GameState, QueueJob, TimedActivity } from '../state';
import { newCombatState } from './combat';
import { refineBlocker, refineStep, startRefining } from './dantianRefining';
import { contemplateBlocker, uniqueDaoDef } from './dao';
import { canTemper } from './physique';
import { canPerform } from './skills';
import { nurtureBlocker } from './soul';
import { belowBlocker } from './worldBelow';

// One queue for every activity (El [FATE], 2026-11-09). The work queue (crafts, a player's
// suggestion) and the combat queue (Fěr, XjoeCZ) were two lists on two pages; now crafts, fights and
// the activities with no count of their own (meditation, tempering, the soul, the dantian, the Daos)
// go in one list, done in turn, away or not: "temper until you rest, meditate two hours, then brew
// fifty pills". Started by hand, it runs from its first job that can be done; a job that cannot is
// dropped and the Chronicle says why. Starting anything else by hand, or a lost fight, pauses it where
// it is. One thing at a time, as ever: the queue only saves you the clicks between them.

/** At most this many jobs: the work queue's ten and the combat queue's ten. */
export const QUEUE_MAX = 20;
export const COMBAT_JOB_MAX = 100_000;
/** The longest a timed job may be, in hours. */
export const TIMED_JOB_MAX_HOURS = 720;

export const TIMED_ACTIVITIES: { id: TimedActivity; name: string; untilStops: boolean }[] = [
  { id: 'meditate', name: 'Meditate', untilStops: false },
  { id: 'temper', name: 'Temper your body', untilStops: true },
  { id: 'nurtureSoul', name: 'Nurture your soul', untilStops: true },
  { id: 'refineDantian', name: 'Refine your dantian', untilStops: true },
  { id: 'contemplate', name: 'Contemplate a Dao', untilStops: true },
  { id: 'comprehendUnique', name: 'Comprehend your own Dao', untilStops: true },
];

export function queueRoom(state: GameState): number {
  return roomFor(QUEUE_MAX) - state.activityQueue.length;
}

/** What a job is, in a few words. */
export function jobName(job: QueueJob): string {
  if (job.kind === 'craft') return SKILL_ACTIONS[job.actionId]?.name ?? 'A craft';
  if (job.kind === 'fight') return MONSTERS[job.monsterId]?.name ?? 'A beast';
  if (job.activity === 'contemplate' && job.daoId) return `Contemplate the ${DAOS[job.daoId]?.name ?? 'Dao'}`;
  return TIMED_ACTIVITIES.find((a) => a.id === job.activity)?.name ?? 'An activity';
}

/** How far along a job is, in a few words. */
export function jobProgress(job: QueueJob): string {
  if (job.kind === 'craft') return `${job.made.toLocaleString()} / ${job.qty.toLocaleString()}`;
  if (job.kind === 'fight') return `${job.done.toLocaleString()} / ${job.qty.toLocaleString()} kills`;
  const h = (sec: number) => `${Math.round((sec / 3600) * 10) / 10}h`;
  return job.sec > 0 ? `${h(job.spent)} / ${h(job.sec)}` : `${h(job.spent)}, until it stops`;
}

export function queueCraft(state: GameState, actionId: string, qty: number): boolean {
  const n = Math.min(CRAFT_JOB_MAX, Math.floor(qty));
  if (!SKILL_ACTIONS[actionId] || !(n >= 1) || queueRoom(state) <= 0) return false;
  state.activityQueue.push({ kind: 'craft', actionId, qty: n, made: 0 });
  return true;
}

export function queueFight(state: GameState, regionId: string, monsterId: string, qty: number): boolean {
  const n = Math.min(COMBAT_JOB_MAX, Math.floor(qty));
  const region = REGIONS.find((r) => r.id === regionId);
  if (!region?.monsters.includes(monsterId) || !MONSTERS[monsterId] || !(n >= 1) || queueRoom(state) <= 0) return false;
  state.activityQueue.push({ kind: 'fight', regionId, monsterId, qty: n, done: 0 });
  return true;
}

/** An activity for so many hours; 0 hours is until it stops by itself, which meditation never does. */
export function queueTimed(state: GameState, activity: TimedActivity, hours: number, daoId?: DaoId): boolean {
  const def = TIMED_ACTIVITIES.find((a) => a.id === activity);
  if (!def || queueRoom(state) <= 0 || !(hours >= 0) || hours > TIMED_JOB_MAX_HOURS) return false;
  if (hours === 0 && !def.untilStops) return false;
  if (activity === 'contemplate' && !(daoId && DAOS[daoId])) return false;
  state.activityQueue.push({ kind: 'timed', activity, ...(activity === 'contemplate' ? { daoId } : {}), sec: Math.round(hours * 3600), spent: 0 });
  return true;
}

function matches(job: QueueJob | undefined, a: ActionState | null): boolean {
  if (!job || !a || !('queued' in a) || !a.queued) return false;
  if (job.kind === 'craft') return a.type === 'skill' && a.actionId === job.actionId;
  if (job.kind === 'fight') return a.type === 'combat' && a.monsterId === job.monsterId;
  // A Dao queue on the Dao page may move contemplation on to the next Dao: still the same job.
  return a.type === job.activity;
}

/** Whether the queue is what you are doing now. */
export function queueRunning(state: GameState): boolean {
  return matches(state.activityQueue[0], state.action);
}

/** The first job, when the queue is what you are doing now. */
export function runningJob(state: GameState): QueueJob | null {
  return queueRunning(state) ? state.activityQueue[0] : null;
}

/** Take a job out. Returns whether it was the one under way. */
export function unqueue(state: GameState, index: number): boolean {
  if (index < 0 || index >= state.activityQueue.length) return false;
  const wasRunning = index === 0 && queueRunning(state);
  state.activityQueue.splice(index, 1);
  return wasRunning;
}

/** Move a job one place earlier. Returns whether the one under way moved from the front. */
export function moveEarlier(state: GameState, index: number): boolean {
  const q = state.activityQueue;
  if (index <= 0 || index >= q.length) return false;
  const wasRunning = index === 1 && queueRunning(state);
  [q[index - 1], q[index]] = [q[index], q[index - 1]];
  return wasRunning;
}

function leaveCombat(s: GameState): void {
  s.combat = null;
  s.buffs = s.buffs.filter((b) => b.kind !== 'technique');
}

/** Start a job, or say why it cannot be started now. */
function tryStart(g: GameContext, job: QueueJob): string | null {
  const s = g.state;
  if (job.kind === 'craft') {
    const def = SKILL_ACTIONS[job.actionId];
    if (!def) return 'No such recipe';
    const check = canPerform(s, def);
    if (!check.ok) return check.reason ?? 'It cannot be done now';
    leaveCombat(s);
    s.action = { type: 'skill', actionId: def.id, progressSec: 0, queued: true };
    return null;
  }
  if (job.kind === 'fight') {
    const region = REGIONS.find((r) => r.id === job.regionId);
    if (!region || !MONSTERS[job.monsterId]) return 'That beast is not there';
    const below = belowBlocker(s, region);
    if (below) return below;
    if (s.combat) s.combat.nextMonsterId = job.monsterId;
    else s.combat = { ...newCombatState(job.monsterId), resource: 0 };
    s.action = { type: 'combat', regionId: job.regionId, monsterId: job.monsterId, queued: true };
    return null;
  }
  switch (job.activity) {
    case 'meditate':
      leaveCombat(s);
      s.action = { type: 'meditate', queued: true };
      return null;
    case 'temper': {
      const check = canTemper(g);
      if (!check.ok) return check.reason ?? 'Your body cannot be tempered now';
      leaveCombat(s);
      s.action = { type: 'temper', progressSec: 0, queued: true };
      return null;
    }
    case 'nurtureSoul': {
      const blocked = nurtureBlocker(s);
      if (blocked) return blocked;
      leaveCombat(s);
      s.action = { type: 'nurtureSoul', queued: true };
      return null;
    }
    case 'refineDantian': {
      const target = s.dantianWork.target;
      if (!target) return 'Choose the Foundation or the Golden Core to refine first';
      const blocked = refineBlocker(s, target);
      if (blocked) return blocked;
      const step = refineStep(s, target);
      if (!step || s.dantianWork.progress >= step.refineSec) return 'This step of refining is ready to be attempted';
      leaveCombat(s);
      if (!startRefining(g, target)) return 'Refining cannot go on now';
      s.action = { type: 'refineDantian', queued: true };
      return null;
    }
    case 'contemplate': {
      if (!job.daoId || !DAOS[job.daoId]) return 'No such Dao';
      const blocked = contemplateBlocker(s, job.daoId);
      if (blocked) return blocked;
      leaveCombat(s);
      s.action = { type: 'contemplate', daoId: job.daoId, queued: true };
      return null;
    }
    case 'comprehendUnique':
      if (!uniqueDaoDef(s)) return 'You have no Dao of your own this life';
      leaveCombat(s);
      s.action = { type: 'comprehendUnique', queued: true };
      return null;
  }
}

/** Start the first job that can be done now, dropping those that cannot. Returns whether one started. */
export function runQueue(g: GameContext): boolean {
  const q = g.state.activityQueue;
  while (q.length) {
    const reason = tryStart(g, q[0]);
    if (reason === null) {
      g.invalidate();
      return true;
    }
    const job = q.shift()!;
    g.log(`Queue: ${jobName(job)} skipped. ${reason.replace(/\.$/, '')}.`, 'warning');
  }
  return false;
}

/** The job under way is over: on to the next, or back to meditation when there are none. */
export function finishJob(g: GameContext, line: string): void {
  const s = g.state;
  s.activityQueue.shift();
  g.log(`Queue: ${line}`, 'success');
  if (runQueue(g)) return;
  leaveCombat(s);
  s.action = { type: 'meditate' };
  g.log('Queue: all done. You return to meditation.', 'success');
  g.invalidate();
}

/**
 * A timed job's clock, after the activity's own tick. `wasRunning` is whether the queue was what you
 * were doing before that tick: if it no longer is, the activity stopped by itself (a body tempered
 * as far as it goes, a step of refining done, a Dao filled), and the queue moves on.
 */
export function tickQueue(g: GameContext, dt: number, wasRunning: boolean): void {
  const s = g.state;
  const job = s.activityQueue[0];
  if (!job || job.kind !== 'timed') return;
  if (queueRunning(s)) {
    job.spent += dt;
    if (job.sec > 0 && job.spent >= job.sec) finishJob(g, `${jobName(job)} done, ${jobProgress(job).split(' / ')[1]}.`);
  } else if (wasRunning) {
    finishJob(g, `${jobName(job)} has gone as far as it can for now.`);
  }
}

/** A kill while the queue runs: count it, and move on when the job's count is reached. */
export function queueKill(g: GameContext): void {
  const job = runningJob(g.state);
  if (job?.kind !== 'fight') return;
  if (++job.done >= job.qty) finishJob(g, `${jobName(job)} done, ${job.qty.toLocaleString()} ${job.qty === 1 ? 'kill' : 'kills'}.`);
}
