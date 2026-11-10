import { useRef, useState, type ReactNode } from 'react';
import { useFlip } from './useFlip';
import { DAOS, type DaoId } from '../data/daos';
import { MONSTERS } from '../data/combat';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import type { QueueJob, TimedActivity } from '../engine/state';
import { jobEstimate, jobName, jobProgress, QUEUE_MAX, queueRunning, queueWaiting, TIMED_ACTIVITIES, TIMED_JOB_MAX_HOURS } from '../engine/systems/activityQueue';
import { ITEMS } from '../data/items';
import { about } from './format';
import { contemplateBlocker, uniqueDaoDef } from '../engine/systems/dao';
import { isUnlocked } from '../engine/systems/tutorial';
import { roomFor } from '../engine/supporter';
import { Bar } from './components';
import { useGame } from './useGame';

/**
 * One queue for every activity (engine/systems/activityQueue.ts): crafts, fights and timed
 * activities, done in turn. The same panel on the professions' pages and the Combat page, each adding
 * its own kind of job (`adder`); the timed activities can be added from either. Folded, so a page with
 * nothing queued looks as it always did; the summary says what is queued and whether it is running.
 */
export function ActivityQueue({ adder, startOpen = false }: { adder?: ReactNode; startOpen?: boolean }) {
  const game = useGame();
  const s = game.state;
  const q = s.activityQueue;
  const running = queueRunning(s);
  const waiting = queueWaiting(s);
  const room = roomFor(QUEUE_MAX);
  // Jobs moved earlier, or closing up after one is done, glide to their places (ui/useFlip.ts).
  const list = useRef<HTMLDivElement>(null);
  useFlip(list);
  // What can be told of how long it all takes: the jobs whose time is known.
  const estimates = q.map((job) => jobEstimate(game, job));
  const known = estimates.reduce((sum, e) => sum + (e.sec ?? 0), 0);
  const unknown = estimates.some((e) => e.sec === null);
  return (
    // Open at first where the page asks (the Combat page, where the + on a card fills it); after that
    // it stays as the player leaves it, since the prop never changes.
    <details className="panel venue mb-3 work-queue" {...(startOpen ? { open: true } : {})}>
      <summary>
        <span className="venue-title">Queue</span>
        <span className={`detail-2 text-xs ${running ? 'jade' : 'faint'}`}>
          {q.length === 0
            ? 'Empty'
            : `${q.length} of ${room} jobs · ${running ? 'running' : waiting ? 'waiting' : 'paused'}${known > 0 ? ` · ${about(known)}${unknown ? ' and more' : ''}` : ''}`}
        </span>
      </summary>
      <div className="col stack-2" ref={list}>
        <span className="faint text-xs">
          Up to {room} jobs, crafts, fights and activities alike, done in turn, away or not. When one is done, or can go no further, the next
          begins; one that cannot go on yet waits at the back with its reason, and is tried again every minute. With none left you return
          to meditation. Starting anything by hand, or losing a fight, pauses the queue. Times are estimates.
        </span>
        {q.map((job, i) => (
          <JobRow key={jobId(job)} job={job} index={i} estimate={estimates[i]} />
        ))}
        {q.length > 0 && (
          <div>
            <button className={running || waiting ? 'small' : 'primary'} onClick={() => (running || waiting ? game.meditate() : game.runQueue())}>
              {running || waiting ? 'Pause' : q.some(started) ? 'Resume the queue' : 'Start the queue'}
            </button>
          </div>
        )}
        {q.length < room && (
          <>
            {adder}
            <TimedAdder />
          </>
        )}
      </div>
    </details>
  );
}

/** A job's own name for this session, kept as it moves, so its row moves with it (ui/useFlip.ts). */
const ids = new WeakMap<QueueJob, string>();
let nextId = 0;
function jobId(job: QueueJob): string {
  let id = ids.get(job);
  if (!id) ids.set(job, (id = `job-${++nextId}`));
  return id;
}

function started(job: QueueJob): boolean {
  return job.kind === 'craft' ? job.made > 0 : job.kind === 'fight' ? job.done > 0 : job.spent > 0;
}

function JobRow({ job, index, estimate }: { job: QueueJob; index: number; estimate: ReturnType<typeof jobEstimate> }) {
  const game = useGame();
  const name = jobName(job);
  const where =
    job.kind === 'craft' ? SKILLS[SKILL_ACTIONS[job.actionId]?.skill]?.name : job.kind === 'fight' ? 'Fight' : 'Activity';
  const icon = job.kind === 'craft' ? SKILLS[SKILL_ACTIONS[job.actionId]?.skill]?.icon : job.kind === 'fight' ? MONSTERS[job.monsterId]?.icon ?? '⚔️' : '';
  const value = job.kind === 'craft' ? job.made : job.kind === 'fight' ? job.done : job.spent;
  const max = job.kind === 'craft' || job.kind === 'fight' ? job.qty : job.sec;
  return (
    <div className="spread wrap" data-flip={jobId(job)}>
      <span className="col" style={{ gap: 2, flex: '1 1 200px', minWidth: 0 }}>
        <span>
          {index + 1}. {icon} {name} <span className="faint text-xs">· {where}</span>
        </span>
        {max > 0 && !(job.kind === 'craft' && job.until !== undefined) ? (
          <Bar value={value} max={max} label={jobProgress(job)} />
        ) : (
          <span className="faint text-xs">{jobProgress(job)}</span>
        )}
        <span className="faint text-xs">
          {estimate.sec !== null && estimate.sec > 0 ? `${about(estimate.sec)} left` : ''}
          {job.kind === 'craft' && job.keep ? `${estimate.sec ? ' · ' : ''}keeps ${job.keep.toLocaleString()} of each ingredient` : ''}
          {job.kind === 'fight' && job.keepHeal ? `${estimate.sec ? ' · ' : ''}stops at your last ${job.keepHeal.toLocaleString()} healing` : ''}
        </span>
        {estimate.missing.length > 0 && (
          <span className="warning-text text-xs">
            Missing {estimate.missing.map((m) => `${m.qty.toLocaleString()} ${ITEMS[m.itemId]?.name ?? m.itemId}`).join(', ')}
          </span>
        )}
        {job.waiting && <span className="warning-text text-xs">Waiting: {job.waiting}.</span>}
      </span>
      <span className="row" style={{ gap: 4 }}>
        {index > 0 && (
          <button className="small" aria-label={`Move ${name} earlier`} onClick={() => game.moveQueuedEarlier(index)}>
            ↑
          </button>
        )}
        <button className="small" aria-label={`Take ${name} out of the queue`} onClick={() => game.unqueue(index)}>
          ✕
        </button>
      </span>
    </div>
  );
}

/** Add a timed activity: the ones whose pages you have, for so many hours or until it stops by itself. */
function TimedAdder() {
  const game = useGame();
  const s = game.state;
  const open = TIMED_ACTIVITIES.filter((a) => {
    if (a.id === 'temper') return isUnlocked(s, 'physique');
    if (a.id === 'nurtureSoul') return isUnlocked(s, 'soul');
    if (a.id === 'contemplate') return isUnlocked(s, 'dao');
    if (a.id === 'comprehendUnique') return !!uniqueDaoDef(s);
    if (a.id === 'refineDantian') return !!s.dantianWork.target;
    return true;
  });
  const daos = (Object.keys(DAOS) as DaoId[]).filter((id) => !contemplateBlocker(s, id));
  const [pick, setPick] = useState<TimedActivity>('meditate');
  const [dao, setDao] = useState<DaoId | ''>('');
  const [hours, setHours] = useState(2);
  const [untilStops, setUntilStops] = useState(false);
  const activity = open.some((a) => a.id === pick) ? pick : 'meditate';
  const def = TIMED_ACTIVITIES.find((a) => a.id === activity)!;
  const chosenDao = daos.includes(dao as DaoId) ? (dao as DaoId) : daos[0];
  const toEnd = untilStops && def.untilStops;
  const ok = (toEnd || (hours > 0 && hours <= TIMED_JOB_MAX_HOURS)) && (activity !== 'contemplate' || !!chosenDao);
  return (
    <div className="row wrap">
      <select aria-label="Activity to queue" value={activity} onChange={(e) => setPick(e.target.value as TimedActivity)}>
        {open.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>
      {activity === 'contemplate' && (
        <select aria-label="Dao to contemplate" value={chosenDao ?? ''} onChange={(e) => setDao(e.target.value as DaoId)}>
          {daos.map((id) => (
            <option key={id} value={id}>
              {DAOS[id].name}
            </option>
          ))}
        </select>
      )}
      {!toEnd && (
        <label className="row text-sm" style={{ gap: 6 }}>
          <input
            type="number"
            aria-label="Hours"
            min={0.1}
            step={0.5}
            max={TIMED_JOB_MAX_HOURS}
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            style={{ width: '5em' }}
          />
          <span className="muted">hours</span>
        </label>
      )}
      {def.untilStops && (
        <label className="row text-sm" style={{ gap: 6 }}>
          <input type="checkbox" checked={untilStops} onChange={(e) => setUntilStops(e.target.checked)} />
          <span className="muted">until it stops by itself</span>
        </label>
      )}
      <button disabled={!ok} onClick={() => game.queueTimed(activity, toEnd ? 0 : hours, activity === 'contemplate' ? chosenDao : undefined)}>
        Add the activity
      </button>
    </div>
  );
}
