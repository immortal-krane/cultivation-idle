import { CRAFT_JOB_MAX } from '../../data/crafting';
import { MONSTERS, REGIONS } from '../../data/combat';
import { DAOS, type DaoId } from '../../data/daos';
import { SKILL_ACTIONS } from '../../data/skills';
import { roomFor } from '../supporter';
import type { ActionState, GameContext, GameState, IdleActivity, QueueJob, TimedActivity } from '../state';
import { damageReduction, dungeonBlocker, hitChance, newCombatState, pauseDungeon, RESPAWN_SEC, resumeBlocker, resumeDungeon, startDungeon, woundBlocker } from './combat';
import { DUNGEON_BY_ID, DUNGEON_NEXT_ENEMY_SEC, dungeonDrops } from '../../data/dungeons';
import { critMultOf } from '../stats';
import { ITEMS } from '../../data/items';
import { haveForCost, itemCount } from './inventory';
import { monsterDuelStats } from './quickFight';
import { playerDuelStats } from './rivals';
import { refineBlocker, refineStep, startRefining } from './dantianRefining';
import { contemplateBlocker, uniqueDaoDef } from './dao';
import { canTemper } from './physique';
import { canPerform, effectiveInterval } from './skills';
import { nurtureBlocker } from './soul';
import { belowBlocker } from './worldBelow';
import { realmFightBlocker } from './secretRealm';
import { amount } from '../numText';
import { runsAt } from './queueProjection';
import { isTravelling } from './place';
import { inSeclusion } from './seclusion';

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
  if (job.kind === 'dungeon') return `${job.chaos ? 'The chaos of the ' : ''}${DUNGEON_BY_ID[job.dungeonId]?.name ?? 'A dungeon'}`;
  if (job.activity === 'contemplate' && job.daoId) return `Contemplate the ${DAOS[job.daoId]?.name ?? 'Dao'}`;
  return TIMED_ACTIVITIES.find((a) => a.id === job.activity)?.name ?? 'An activity';
}

/** How far along a job is, in a few words. */
export function jobProgress(job: QueueJob): string {
  if (job.kind === 'craft' && job.until !== undefined) return `${amount(job.made)} made, until you hold ${amount(job.until)}`;
  if (job.kind === 'craft') return `${amount(job.made)} / ${amount(job.qty)}`;
  if (job.kind === 'fight' && job.until) return `${amount(job.done)} / ${amount(job.qty)} kills at most, until you hold ${amount(job.until.qty)} ${ITEMS[job.until.itemId]?.name ?? ''}`;
  if (job.kind === 'fight') return `${amount(job.done)} / ${amount(job.qty)} kills`;
  if (job.kind === 'dungeon' && job.until) return `${amount(job.done)} / ${amount(job.qty)} runs at most, until you hold ${amount(job.until.qty)} ${ITEMS[job.until.itemId]?.name ?? ''}`;
  if (job.kind === 'dungeon') return `${amount(job.done)} / ${amount(job.qty)} runs`;
  const h = (sec: number) => `${Math.round((sec / 3600) * 10) / 10}h`;
  return job.sec > 0 ? `${h(job.spent)} / ${h(job.sec)}` : `${h(job.spent)}, until it stops`;
}

/** A whole number of at least 1, or undefined: a condition left empty is no condition. */
const count = (n: number | undefined) => (n !== undefined && Number.isFinite(n) && n >= 1 ? Math.floor(n) : undefined);

/**
 * A craft: so many times, or `until` you hold so many of what it makes (then `qty` is the most it will
 * make), never using an ingredient below `keep`.
 */
export function queueCraft(state: GameState, actionId: string, qty: number, opts: { until?: number; keep?: number } = {}): boolean {
  const until = count(opts.until);
  const n = until !== undefined ? CRAFT_JOB_MAX : Math.min(CRAFT_JOB_MAX, Math.floor(qty));
  if (!SKILL_ACTIONS[actionId] || !(n >= 1) || queueRoom(state) <= 0) return false;
  const keep = count(opts.keep);
  state.activityQueue.push({ kind: 'craft', actionId, qty: n, made: 0, ...(until !== undefined ? { until } : {}), ...(keep !== undefined ? { keep } : {}) });
  return true;
}

/** A fight: so many kills, waiting whenever the healing you eat is down to `keepHeal`. */
export function queueFight(state: GameState, regionId: string, monsterId: string, qty: number, opts: { keepHeal?: number; until?: { itemId: string; qty: number } } = {}): boolean {
  const n = Math.min(COMBAT_JOB_MAX, Math.floor(qty));
  const region = REGIONS.find((r) => r.id === regionId);
  if (!region?.monsters.includes(monsterId) || !MONSTERS[monsterId] || !(n >= 1) || queueRoom(state) <= 0) return false;
  const keepHeal = count(opts.keepHeal);
  // Hunting until you hold a drop: only one this beast can drop, and `qty` stays the kill limit.
  const holdQty = count(opts.until?.qty);
  const until = opts.until && holdQty && MONSTERS[monsterId].loot.some((l) => l.itemId === opts.until!.itemId) ? { itemId: opts.until.itemId, qty: holdQty } : undefined;
  state.activityQueue.push({ kind: 'fight', regionId, monsterId, qty: n, done: 0, ...(keepHeal !== undefined ? { keepHeal } : {}), ...(until ? { until } : {}) });
  return true;
}

/** The most runs one dungeon job may ask for. */
export const DUNGEON_JOB_MAX = 10_000;

/**
 * A dungeon: so many runs, each paid as it begins (Kit, 2026-12-06: "queue dungeons like other mobs").
 * Stops early, as a run started by hand does, once you hold a drop or the healing is down to a reserve.
 */
export function queueDungeon(state: GameState, dungeonId: string, qty: number, opts: { keepHeal?: number; until?: { itemId: string; qty: number }; chaos?: boolean } = {}): boolean {
  const n = Math.min(DUNGEON_JOB_MAX, Math.floor(qty));
  if (!DUNGEON_BY_ID[dungeonId] || !(n >= 1) || queueRoom(state) <= 0) return false;
  const keepHeal = count(opts.keepHeal);
  const holdQty = count(opts.until?.qty);
  const until = opts.until && holdQty && dungeonDrops(dungeonId).includes(opts.until.itemId) ? { itemId: opts.until.itemId, qty: holdQty } : undefined;
  state.activityQueue.push({ kind: 'dungeon', dungeonId, qty: n, done: 0, ...(opts.chaos ? { chaos: true } : {}), ...(keepHeal !== undefined ? { keepHeal } : {}), ...(until ? { until } : {}) });
  return true;
}

/** The shortest timed job, in seconds: a typed 0.0001 hours is not a job, and must never round to "until it stops". */
export const TIMED_JOB_MIN_SEC = 60;

/**
 * Why this many hours cannot be a timed job's length, or null when it can. 0 is "until it stops by
 * itself", only for the activities that can; any other length converts to whole seconds first and must
 * reach the minimum. `keepSec` is a job's own current length, which stays valid whatever it is.
 */
export function timedHoursProblem(activity: TimedActivity, hours: number, keepSec?: number): string | null {
  const def = TIMED_ACTIVITIES.find((a) => a.id === activity);
  if (!def) return 'That activity cannot be queued';
  if (!Number.isFinite(hours) || hours < 0) return 'Enter a number of hours, 0 or more';
  if (hours > TIMED_JOB_MAX_HOURS) return `At most ${TIMED_JOB_MAX_HOURS} hours`;
  const sec = Math.round(hours * 3600);
  if (keepSec !== undefined && sec === keepSec) return null;
  if (hours === 0) return def.untilStops ? null : `${def.name} never stops by itself: give it a number of hours`;
  if (sec < TIMED_JOB_MIN_SEC) return `Too short: at least ${TIMED_JOB_MIN_SEC / 60} minute (${Math.round((TIMED_JOB_MIN_SEC / 3600) * 1000) / 1000} hours)`;
  return null;
}

/** An activity for so many hours; 0 hours is until it stops by itself, which meditation never does. */
export function queueTimed(state: GameState, activity: TimedActivity, hours: number, daoId?: DaoId): boolean {
  if (queueRoom(state) <= 0 || timedHoursProblem(activity, hours)) return false;
  if (activity === 'contemplate' && !(daoId && DAOS[daoId])) return false;
  state.activityQueue.push({ kind: 'timed', activity, ...(activity === 'contemplate' ? { daoId } : {}), sec: Math.round(hours * 3600), spent: 0 });
  return true;
}

/** A change to a queued job's amounts, from its row (roadmap stage 52): only what is given changes. */
export interface JobEdit {
  /** A craft's times or its most, a fight's kills. */
  qty?: number;
  /** A craft: hold so many of what it makes; null goes back to "times". */
  until?: number | null;
  /** A craft: keep at least so many of each ingredient; 0 or null keeps none. */
  keep?: number | null;
  /** A fight: stop at your last so many healing items; 0 or null does not. */
  keepHeal?: number | null;
  /** A fight: done once you hold so many of a drop; null hunts by kills only. */
  hunt?: { itemId: string; qty: number } | null;
  /** A timed job: hours; 0 runs until it stops by itself, where the activity can. */
  hours?: number;
}

/**
 * Change a queued job's amounts in place, without taking it out and adding it again. Nothing else in
 * the queue moves. Returns whether the job is now already done (a count lowered to what it has made),
 * for the caller to finish it; false when nothing was changed.
 */
export function editJob(state: GameState, index: number, edit: JobEdit): boolean | null {
  const job = state.activityQueue[index];
  if (!job) return null;
  const whole = (n: number, max: number) => Math.max(1, Math.min(max, Math.floor(n)));
  if (job.kind === 'craft') {
    if (edit.until !== undefined) {
      if (edit.until === null) {
        delete job.until;
        if (job.qty >= CRAFT_JOB_MAX && edit.qty === undefined) job.qty = Math.max(job.made + 1, 10);
      } else if (edit.until >= 1) {
        job.until = whole(edit.until, CRAFT_JOB_MAX);
        job.qty = CRAFT_JOB_MAX;
      }
    }
    if (edit.qty !== undefined && edit.qty >= 1 && job.until === undefined) job.qty = whole(edit.qty, CRAFT_JOB_MAX);
    if (edit.keep !== undefined) {
      if (edit.keep && edit.keep >= 1) job.keep = whole(edit.keep, CRAFT_JOB_MAX);
      else delete job.keep;
    }
    delete job.waiting;
    return job.made >= job.qty;
  }
  if (job.kind === 'fight' || job.kind === 'dungeon') {
    if (edit.qty !== undefined && edit.qty >= 1) job.qty = whole(edit.qty, job.kind === 'fight' ? COMBAT_JOB_MAX : DUNGEON_JOB_MAX);
    if (edit.keepHeal !== undefined) {
      if (edit.keepHeal && edit.keepHeal >= 1) job.keepHeal = whole(edit.keepHeal, COMBAT_JOB_MAX);
      else delete job.keepHeal;
    }
    if (edit.hunt !== undefined) {
      if (edit.hunt && edit.hunt.qty >= 1) job.until = { itemId: edit.hunt.itemId, qty: whole(edit.hunt.qty, COMBAT_JOB_MAX) };
      else delete job.until;
    }
    delete job.waiting;
    return job.done >= job.qty;
  }
  if (edit.hours !== undefined && !timedHoursProblem(job.activity, edit.hours, job.sec)) {
    job.sec = Math.round(edit.hours * 3600);
    delete job.waiting;
    return job.sec > 0 && job.spent >= job.sec;
  }
  return false;
}

function matches(job: QueueJob | undefined, a: ActionState | null): boolean {
  if (!job || !a || !('queued' in a) || !a.queued) return false;
  // The default activity, done while the queue waits, is not the queue's job even when it is the same activity.
  if ('idle' in a && a.idle) return false;
  if (job.kind === 'craft') return a.type === 'skill' && a.actionId === job.actionId;
  if (job.kind === 'fight') return a.type === 'combat' && a.monsterId === job.monsterId;
  if (job.kind === 'dungeon') return a.type === 'dungeon' && a.dungeonId === job.dungeonId;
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

/**
 * Move a job from one place to another (drag and drop, or the arrows). The job keeps what it has done.
 * Returns whether the job under way left the front, so the queue must start what is there now.
 */
export function moveJob(state: GameState, from: number, to: number): boolean {
  const q = state.activityQueue;
  if (from < 0 || from >= q.length || to < 0 || to >= q.length || from === to) return false;
  const wasRunning = queueRunning(state);
  const front = q[0];
  const [job] = q.splice(from, 1);
  q.splice(to, 0, job);
  return wasRunning && q[0] !== front;
}

/** Take several jobs out at once. Returns whether the one under way was among them. */
export function unqueueMany(state: GameState, indices: number[]): boolean {
  const q = state.activityQueue;
  const drop = new Set(indices.filter((i) => i >= 0 && i < q.length));
  if (!drop.size) return false;
  const wasRunning = drop.has(0) && queueRunning(state);
  state.activityQueue = q.filter((_, i) => !drop.has(i));
  return wasRunning;
}

/**
 * Put jobs just taken out back where they stood (roadmap stage 55: a line says what was taken out,
 * with Put it back). Each goes back at its old place, or at the end if the queue is shorter now, and
 * never past the queue's room. Returns whether the job at the front changed while the queue ran.
 */
export function requeue(state: GameState, back: { index: number; job: QueueJob }[]): boolean {
  const q = state.activityQueue;
  const front = q[0];
  const running = queueRunning(state);
  for (const { index, job } of [...back].sort((a, b) => a.index - b.index)) {
    if (queueRoom(state) <= 0) break;
    q.splice(Math.min(Math.max(0, index), q.length), 0, job);
  }
  return running && q[0] !== front;
}

function leaveCombat(s: GameState): void {
  s.combat = null;
  s.buffs = s.buffs.filter((b) => b.kind !== 'technique');
}

const ROAD_REASON = 'You are on the road. Wait until you arrive.';
/** Sealed in, only meditation goes on, as the buttons say (game.ts sealedIn): the queue used to start a craft or a fight behind a sealed door. */
const SEALED_REASON = 'The door is sealed. The job waits until it opens.';

/** Start a job, or say why it cannot be started now. */
function tryStart(g: GameContext, job: QueueJob): string | null {
  const s = g.state;
  if (isTravelling(s) && job.kind !== 'timed') return ROAD_REASON;
  if (inSeclusion(s) && job.kind !== 'timed') return SEALED_REASON;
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
    const below = belowBlocker(s, region) ?? realmFightBlocker(s) ?? woundBlocker(g);
    if (below) return below;
    if (s.combat) s.combat.nextMonsterId = job.monsterId;
    else s.combat = { ...newCombatState(job.monsterId), resource: 0 };
    s.action = { type: 'combat', regionId: job.regionId, monsterId: job.monsterId, queued: true };
    return null;
  }
  if (job.kind === 'dungeon') return startDungeonJob(g, job);
  // On the road only qi circulation goes on (the manual buttons say the same, game.ts sealedIn):
  // the rest of the queue waits for the town at the end of it.
  if (isTravelling(s) && job.activity !== 'meditate') return ROAD_REASON;
  if (inSeclusion(s) && job.activity !== 'meditate') return SEALED_REASON;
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

/**
 * A queued dungeon: the run left part-way there is taken up first (its entry is paid), else a new one
 * is entered, for the runs the job still has to go.
 */
function startDungeonJob(g: GameContext, job: QueueJob & { kind: 'dungeon' }): string | null {
  const s = g.state;
  if (!DUNGEON_BY_ID[job.dungeonId]) return 'No such dungeon';
  const other = realmFightBlocker(s) ?? woundBlocker(g);
  if (other) return other;
  const left = Math.max(1, job.qty - job.done);
  const resume = !!s.dungeonRecords[job.dungeonId]?.paused && !resumeBlocker(s, job.dungeonId);
  if (!resume) {
    const blocked = dungeonBlocker(g, job.dungeonId, !!job.chaos);
    if (blocked) return blocked;
  }
  // A run of another dungeon under way keeps its place, as leaving it by hand does.
  if (s.action?.type === 'dungeon' && s.action.dungeonId !== job.dungeonId) pauseDungeon(s);
  leaveCombat(s);
  const ok = resume ? resumeDungeon(g, job.dungeonId) : startDungeon(g, job.dungeonId, left, { until: job.until, keepHeal: job.keepHeal, chaos: job.chaos });
  if (!ok || s.action?.type !== 'dungeon') return 'It cannot be entered now';
  s.action.runs = left - 1;
  s.action.queued = true;
  if (job.until) s.action.until = { ...job.until };
  if (job.keepHeal !== undefined) s.action.keepHeal = job.keepHeal;
  if (job.chaos) s.action.chaos = true;
  return null;
}

/** How often a queue with nothing it can start tries again, in seconds of play. */
export const QUEUE_RETRY_SEC = 60;
/** The pause between one run's chest and the next run's first foe (combat.ts, completeDungeon). */
const DUNGEON_RUN_GAP_SEC = DUNGEON_NEXT_ENEMY_SEC * 3;
const waitedSec = new WeakMap<GameState, number>();

/** The items the queue's jobs use: each craft's ingredients, and the healing a fight keeps. */
export function jobItems(state: GameState, job: QueueJob): string[] {
  if (job.kind === 'craft') return (SKILL_ACTIONS[job.actionId]?.inputs ?? []).map((i) => i.itemId);
  if ((job.kind === 'fight' || job.kind === 'dungeon') && job.keepHeal !== undefined && state.autoHeal.itemId) return [state.autoHeal.itemId];
  return [];
}

/** How many of each item the waiting jobs use you hold, as last seen. */
const neededSeen = new WeakMap<GameState, Record<string, number>>();

function neededCounts(state: GameState): Record<string, number> {
  const out: Record<string, number> = {};
  for (const job of state.activityQueue) for (const id of jobItems(state, job)) out[id] ??= haveForCost(state, id);
  return out;
}

/**
 * Whether you hold more of anything a waiting job uses than when the queue last looked: then it tries
 * again now rather than at the end of the minute. Only a rise counts, so a queue that spends nothing
 * while it waits never tries twice for the same stock. The first look only takes the count.
 */
function suppliesArrived(state: GameState): boolean {
  const now = neededCounts(state);
  const before = neededSeen.get(state);
  neededSeen.set(state, now);
  if (!before) return false;
  return Object.keys(now).some((id) => now[id] > (before[id] ?? 0));
}

const tidy = (reason: string) => reason.replace(/\.$/, '');

/**
 * Whether a job's own condition is already met, so it is done without starting: a craft "until you
 * hold" that you already hold.
 */
function satisfied(state: GameState, job: QueueJob): boolean {
  if ((job.kind === 'fight' || job.kind === 'dungeon') && job.until) return haveForCost(state, job.until.itemId) >= job.until.qty;
  if (job.kind !== 'craft' || job.until === undefined) return false;
  const out = SKILL_ACTIONS[job.actionId]?.outputs[0];
  // "Until I hold ten Qi Gathering Pills" counts a pill of any grade, as the plan that sized the job
  // did (batchPlan.ts) and as every cost does (inventory.ts, costIds). It counted only the one grade
  // the recipe names, so ten low-grade pills were planned as held and brewed for anyway (bug sprint
  // 2026-11-24).
  return !!out && haveForCost(state, out.itemId) >= job.until;
}

/** Why a job's own conditions stop it now (a reserve to keep), or null. */
function heldBack(state: GameState, job: QueueJob): string | null {
  if (job.kind === 'craft' && job.keep) {
    const def = SKILL_ACTIONS[job.actionId];
    const short = def?.inputs.find((i) => haveForCost(state, i.itemId) - i.qty < job.keep!);
    if (short) return `Keeping ${amount(job.keep)} of ${ITEMS[short.itemId]?.name ?? 'an ingredient'}`;
  }
  if (job.kind === 'craft') {
    const kept = keptForWaiting(state, job);
    if (kept) return kept;
  }
  if ((job.kind === 'fight' || job.kind === 'dungeon') && job.keepHeal !== undefined) {
    const heal = state.autoHeal.itemId;
    if (heal && itemCount(state, heal) <= job.keepHeal) return `Keeping your last ${amount(job.keepHeal)} ${ITEMS[heal]?.name ?? 'healing items'}`;
  }
  return null;
}

const SET_ASIDE = 'is set aside for';

/**
 * What a craft waiting its turn still needs is not a later craft's to spend (idle audit, Phase 3 row 2):
 * an arrow job waiting for Spirit Wood kept no Cold Iron Ore, and the smelting behind it used the ore,
 * so the arrows were short of ore when the wood came. A craft that makes something the waiting one
 * uses may still spend it, or a chain would wait on itself; and a craft held only by this rule keeps
 * nothing back, or two such jobs would hold each other for ever.
 */
function keptForWaiting(state: GameState, job: QueueJob & { kind: 'craft' }): string | null {
  const def = SKILL_ACTIONS[job.actionId];
  if (!def) return null;
  const makes = new Set(def.outputs.map((o) => o.itemId));
  const kept = new Map<string, { qty: number; for: string }>();
  for (const other of state.activityQueue) {
    if (other === job || other.kind !== 'craft' || !other.waiting || other.waiting.includes(SET_ASIDE)) continue;
    const od = SKILL_ACTIONS[other.actionId];
    if (!od || od.inputs.some((i) => makes.has(i.itemId))) continue;
    const runs = Math.max(0, other.qty - other.made);
    for (const i of od.inputs) {
      const was = kept.get(i.itemId);
      kept.set(i.itemId, { qty: (was?.qty ?? 0) + i.qty * runs, for: was?.for ?? od.name });
    }
  }
  const short = def.inputs.find((i) => (kept.get(i.itemId)?.qty ?? 0) > 0 && haveForCost(state, i.itemId) - i.qty < kept.get(i.itemId)!.qty);
  if (!short) return null;
  return `${ITEMS[short.itemId]?.name ?? 'An ingredient'} ${SET_ASIDE} ${kept.get(short.itemId)!.for}, which waits its turn`;
}

/**
 * Start the first job that can be done now. One that cannot (a level, a realm, a material nothing
 * has made yet) goes to the back of the queue with its reason, and waits its turn again: it was
 * dropped, and the brew queued before the herbs that feed it was simply lost (a review, 2026-11-10).
 * A job whose condition is already met is done. Returns whether one started.
 */
export function runQueue(g: GameContext): boolean {
  const q = g.state.activityQueue;
  for (let tries = q.length; tries > 0 && q.length; tries--) {
    const job = q[0];
    if (satisfied(g.state, job)) {
      q.shift();
      g.log(`Queue: ${jobName(job)} done: you hold ${job.kind === 'craft' ? amount(job.until!) : (job.kind === 'fight' || job.kind === 'dungeon') && job.until ? `${amount(job.until.qty)} ${ITEMS[job.until.itemId]?.name ?? ''}` : ''}.`, 'success');
      tries++;
      continue;
    }
    const reason = heldBack(g.state, job) ?? tryStart(g, job);
    if (reason === null) {
      delete job.waiting;
      g.invalidate();
      return true;
    }
    // Said once for each new reason, not on every try.
    if (job.waiting !== tidy(reason)) g.log(`Queue: ${jobName(job)} waits its turn again. ${tidy(reason)}.`, 'warning');
    job.waiting = tidy(reason);
    q.push(q.shift()!);
  }
  return false;
}

/** Whether the queue holds jobs but none can start, and you meditate while it waits to try again. */
export function queueWaiting(state: GameState): boolean {
  const a = state.action;
  if (!a || !('queued' in a) || !a.queued || state.activityQueue.length === 0 || queueRunning(state)) return false;
  // Meditation was the only way to wait before the default activity; a save from then waits so still.
  return ('idle' in a && !!a.idle) || a.type === 'meditate';
}

/**
 * Whether the queue holds jobs and has been stopped: neither under way nor waiting its turn. Starting
 * anything by hand or losing a fight leaves it so, and only the player starts it again.
 */
export function queuePaused(state: GameState): boolean {
  return state.activityQueue.length > 0 && !queueRunning(state) && !queueWaiting(state);
}

// ── The default activity (a player, 2026-11-21) ──

export const IDLE_ACTIVITIES: { id: IdleActivity; name: string; opens: string }[] = [
  { id: 'meditate', name: 'Meditate (Qi cultivation)', opens: 'Always open.' },
  { id: 'nurtureSoul', name: 'Nurture your soul', opens: 'Opens with the Soul page.' },
  { id: 'temper', name: 'Temper your body', opens: 'Opens with the Body page.' },
];

/** Why the default activity cannot be done now, or null. Meditation always can. */
export function idleBlocker(g: GameContext, id: IdleActivity): string | null {
  const s = g.state;
  if (id !== 'meditate' && isTravelling(s)) return ROAD_REASON;
  if (id === 'nurtureSoul') return nurtureBlocker(s);
  if (id === 'temper') {
    const check = canTemper(g);
    return check.ok ? null : (check.reason ?? 'Your body cannot be tempered now');
  }
  return null;
}

/**
 * Do the default activity, or meditate when it cannot be done now (and say why, once per reason).
 * `waiting`: the queue holds jobs that cannot start yet, and tries again every minute meanwhile.
 */
export function startIdle(g: GameContext, waiting: boolean): void {
  const s = g.state;
  leaveCombat(s);
  const want = s.idleActivity ?? 'meditate';
  const blocked = idleBlocker(g, want);
  const mark = { ...(waiting ? { queued: true } : {}), idle: true };
  if (want === 'nurtureSoul' && !blocked) s.action = { type: 'nurtureSoul', ...mark };
  else if (want === 'temper' && !blocked) s.action = { type: 'temper', progressSec: 0, ...mark };
  else s.action = { type: 'meditate', ...mark };
  // The default waits for the road to end (resumeAfterRoad), and says nothing: the road is no fault.
  if (blocked === ROAD_REASON) {
    lastIdleBlock.set(s, null);
    return;
  }
  if (blocked && lastIdleBlock.get(s) !== blocked) {
    const name = IDLE_ACTIVITIES.find((a) => a.id === want)?.name ?? 'Your default activity';
    g.log(`${name} cannot be done now: ${tidy(blocked)}. You meditate instead.`, 'info');
  }
  lastIdleBlock.set(s, blocked);
}
const lastIdleBlock = new WeakMap<GameState, string | null>();

/**
 * You have arrived: what waited for the road starts now. A queue that was waiting tries again at
 * once; the default activity, which could only meditate on the road, is done after all.
 */
export function resumeAfterRoad(g: GameContext): void {
  const s = g.state;
  if (queueWaiting(s)) {
    if (!runQueue(g)) startIdle(g, true);
    waitedSec.set(s, 0);
    return;
  }
  const a = s.action;
  if (a && a.type === 'meditate' && 'idle' in a && a.idle && (s.idleActivity ?? 'meditate') !== 'meditate') {
    startIdle(g, !!a.queued && s.activityQueue.length > 0);
    if (s.action?.type !== 'meditate') g.log(`You turn to ${s.action?.type === 'temper' ? 'tempering your body' : 'nurturing your soul'}, your default activity.`, 'info');
  }
  g.invalidate();
}

/** Choose the default activity. Meditation is always allowed; the others once their page is open. */
export function setIdleActivity(state: GameState, id: IdleActivity): boolean {
  if (!IDLE_ACTIVITIES.some((a) => a.id === id)) return false;
  state.idleActivity = id;
  return true;
}

/** Start the queue's next job, or meditate while it waits for one to become possible. */
export function startOrWait(g: GameContext): boolean {
  const s = g.state;
  if (runQueue(g)) return true;
  const idleName = () => (s.action?.type === 'meditate' ? 'meditate' : s.action?.type === 'temper' ? 'temper your body' : 'nurture your soul');
  if (s.activityQueue.length) {
    startIdle(g, true);
    waitedSec.set(s, 0);
    g.log(`Queue: nothing in it can start now. You ${idleName()}, and it tries again every minute.`, 'info');
  } else {
    startIdle(g, false);
    g.log(`Queue: all done. You ${idleName()}, your default activity.`, 'success');
  }
  g.invalidate();
  return false;
}

/** The job under way is over: on to the next, or back to meditation when there are none. */
export function finishJob(g: GameContext, line: string): void {
  g.state.activityQueue.shift();
  g.log(`Queue: ${line}`, 'success');
  startOrWait(g);
}

/** The job under way cannot go on for now: to the back of the queue with its reason, and on to the next. */
export function deferJob(g: GameContext, reason: string): void {
  const q = g.state.activityQueue;
  const job = q.shift();
  if (!job) return;
  job.waiting = tidy(reason);
  q.push(job);
  g.log(`Queue: ${jobName(job)} waits its turn again. ${tidy(reason)}.`, 'warning');
  startOrWait(g);
}

/** Before each craft the queue makes: done if its condition is met, or held back by a reserve. */
export function craftJobCheck(state: GameState, job: QueueJob): 'done' | string | null {
  if (satisfied(state, job)) return 'done';
  return heldBack(state, job);
}

/** About how long a job has left, in seconds (null when it cannot be told), and what it is missing. */
export function jobEstimate(g: GameContext, job: QueueJob): { sec: number | null; missing: { itemId: string; qty: number }[] } {
  const s = g.state;
  if (job.kind === 'timed') return { sec: job.sec > 0 ? Math.max(0, job.sec - job.spent) : null, missing: [] };
  if (job.kind === 'craft') {
    const def = SKILL_ACTIONS[job.actionId];
    if (!def) return { sec: null, missing: [] };
    // A job in the queue is counted where it stands, against what you will hold when its turn comes
    // (batchPlan.ts, runsAt), so its row, the outlook and the reminder agree. A job not queued (a
    // preview) is counted against the ring as it is.
    const index = s.activityQueue.indexOf(job);
    if (index >= 0) {
      const at = runsAt(s, index);
      if (at) return { sec: at.left * effectiveInterval(g, def), missing: at.missing };
    }
    const per = def.outputs[0]?.qty ?? 1;
    const left = Math.max(
      0,
      job.until !== undefined ? Math.min(job.qty - job.made, Math.ceil(Math.max(0, job.until - haveForCost(s, def.outputs[0]?.itemId ?? '')) / per)) : job.qty - job.made,
    );
    // A job with nothing left to make needs nothing.
    const missing = left > 0 ? def.inputs.map((i) => ({ itemId: i.itemId, qty: i.qty * left + (job.keep ?? 0) - haveForCost(s, i.itemId) })).filter((m) => m.qty > 0) : [];
    return { sec: left * effectiveInterval(g, def), missing };
  }
  if (job.kind === 'dungeon') {
    // A run takes about as long as your fastest clear; never cleared, it cannot be told.
    const fastest = s.dungeonRecords[job.dungeonId]?.fastestSec;
    return { sec: fastest ? Math.max(0, job.qty - job.done) * (fastest + DUNGEON_RUN_GAP_SEC) : null, missing: [] };
  }
  const m = MONSTERS[job.monsterId];
  if (!m) return { sec: null, missing: [] };
  const me = playerDuelStats(g);
  const foe = monsterDuelStats(m);
  const perHit = me.attack * (1 + (Math.min(100, me.critChance) / 100) * (critMultOf(me) - 1)) * hitChance(me.accuracy, foe.evasion) * (1 - damageReduction(foe.defense[me.damageType], foe.realm));
  if (!(perHit > 0)) return { sec: null, missing: [] };
  const perKill = (foe.maxHp / perHit) * me.attackIntervalSec + RESPAWN_SEC;
  return { sec: (job.qty - job.done) * perKill, missing: [] };
}

/**
 * A timed job's clock, after the activity's own tick. `wasRunning` is whether the queue was what you
 * were doing before that tick: if it no longer is, the activity stopped by itself (a body tempered
 * as far as it goes, a step of refining done, a Dao filled), and the queue moves on.
 */
export function tickQueue(g: GameContext, dt: number, wasRunning: boolean): void {
  const s = g.state;
  // Waiting for a job to become possible: try again every minute of play, away or not, and at once
  // when something a waiting job uses arrives (bought, gathered or made by hand: the roadmap's stage
  // 52, where the minute's wait after supplying it was the complaint).
  if (queueWaiting(s)) {
    const waited = (waitedSec.get(s) ?? 0) + dt;
    if (waited < QUEUE_RETRY_SEC && !suppliesArrived(s)) {
      waitedSec.set(s, waited);
      return;
    }
    waitedSec.set(s, 0);
    runQueue(g);
    neededSeen.set(s, neededCounts(s));
    return;
  }
  neededSeen.delete(s);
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
  if (++job.done >= job.qty) {
    finishJob(g, `${jobName(job)} done, ${amount(job.qty)} ${job.qty === 1 ? 'kill' : 'kills'}.`);
    return;
  }
  // Hunting until you hold enough of a drop (roadmap stage 52): the first of the two to come stops it.
  if (job.until && haveForCost(g.state, job.until.itemId) >= job.until.qty) {
    finishJob(g, `${jobName(job)} done: you hold ${amount(job.until.qty)} ${ITEMS[job.until.itemId]?.name ?? ''}, after ${amount(job.done)} ${job.done === 1 ? 'kill' : 'kills'}.`);
    return;
  }
  // Down to the healing it was told to keep: it waits, and goes on once there is more.
  const held = heldBack(g.state, job);
  if (held) deferJob(g, held);
}
