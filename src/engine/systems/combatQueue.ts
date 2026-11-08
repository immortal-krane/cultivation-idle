import { roomFor } from '../supporter';
import { MONSTERS, REGIONS } from '../../data/combat';
import type { GameContext, GameState } from '../state';
import { belowBlocker } from './worldBelow';

// The combat queue (Fěr, XjoeCZ), the way the crafting work queue goes: so many kills of one beast, then
// the next. Started by hand, it runs in turn, away or not. A defeat or starting anything else by hand
// pauses it where it is.

export const COMBAT_QUEUE_MAX = 10;
export const COMBAT_JOB_MAX = 100_000;

/** Add a job to the end of the queue. */
export function queueFight(state: GameState, regionId: string, monsterId: string, qty: number): boolean {
  const n = Math.min(COMBAT_JOB_MAX, Math.floor(qty));
  const region = REGIONS.find((r) => r.id === regionId);
  if (!region?.monsters.includes(monsterId) || !MONSTERS[monsterId] || !(n >= 1) || state.combatQueue.length >= roomFor(COMBAT_QUEUE_MAX)) return false;
  state.combatQueue.push({ regionId, monsterId, qty: n, done: 0 });
  return true;
}

/** Whether the combat queue is what you are doing now. */
export function fightQueueRunning(state: GameState): boolean {
  const a = state.action;
  return a?.type === 'combat' && !!a.queued && state.combatQueue[0]?.monsterId === a.monsterId;
}

/** Take a job out. Returns whether it was the one under way. */
export function unqueueFight(state: GameState, index: number): boolean {
  if (index < 0 || index >= state.combatQueue.length) return false;
  const wasRunning = index === 0 && fightQueueRunning(state);
  state.combatQueue.splice(index, 1);
  return wasRunning;
}

/** A kill while the queue runs. Returns the job to move on to, 'done' when the last has ended, or null to carry on. */
export function fightQueueKill(g: GameContext): { regionId: string; monsterId: string } | 'done' | null {
  const s = g.state;
  if (!fightQueueRunning(s)) return null;
  const job = s.combatQueue[0];
  job.done++;
  if (job.done < job.qty) return null;
  s.combatQueue.shift();
  g.log(`Combat queue: ${MONSTERS[job.monsterId].name} done, ${job.qty} ${job.qty === 1 ? 'kill' : 'kills'}.`, 'success');
  // Past any beast the gate has since closed on.
  while (s.combatQueue.length) {
    const next = s.combatQueue[0];
    const region = REGIONS.find((r) => r.id === next.regionId);
    if (region && !belowBlocker(s, region)) return { regionId: next.regionId, monsterId: next.monsterId };
    s.combatQueue.shift();
  }
  return 'done';
}
