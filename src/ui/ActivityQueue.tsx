import { useRef, useState, type ReactNode } from 'react';
import { useFlip } from './useFlip';
import { DAOS, type DaoId } from '../data/daos';
import { MONSTERS } from '../data/combat';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import type { IdleActivity, QueueJob, TimedActivity } from '../engine/state';
import { queueShortages } from '../engine/systems/batchPlan';
import { IDLE_ACTIVITIES, idleBlocker, jobEstimate, jobName, jobProgress, QUEUE_MAX, queueRunning, queueWaiting, TIMED_ACTIVITIES, TIMED_JOB_MAX_HOURS } from '../engine/systems/activityQueue';
import { ITEMS } from '../data/items';
import { about } from './format';
import { contemplateBlocker, uniqueDaoDef } from '../engine/systems/dao';
import { isUnlocked } from '../engine/systems/tutorial';
import { roomFor } from '../engine/supporter';
import { Bar } from './components';
import { useDialogFocus } from './useDialogFocus';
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
  // What each craft will be short of when its turn comes, after the jobs before it (a reorder shows here).
  const shortages = queueShortages(s);
  // Jobs ticked for taking out together, by their row's id so a reorder keeps the ticks.
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const pickedIdx = q.map((job, i) => (picked.has(jobId(job)) ? i : -1)).filter((i) => i >= 0);
  const toggle = (job: QueueJob) => {
    // The row's id is fixed before the update: naming a job is not the updater's business.
    const id = jobId(job);
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };
  // Drag and drop on a pointer; the arrows do the same for a keyboard or a touch screen.
  const [dragFrom, setDragFrom] = useState<number | null>(null);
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
        {q.length > 1 && (
          <span className="faint text-xs">Drag a job to move it, or use its arrows. Tick jobs to take several out at once.</span>
        )}
        {q.map((job, i) => (
          <JobRow
            key={jobId(job)}
            job={job}
            index={i}
            last={i === q.length - 1}
            estimate={estimates[i]}
            short={shortages[i] ?? []}
            picked={picked.has(jobId(job))}
            onPick={() => toggle(job)}
            dragging={dragFrom === i}
            onDragStart={() => setDragFrom(i)}
            onDrop={() => {
              if (dragFrom !== null && dragFrom !== i) game.moveQueued(dragFrom, i);
              setDragFrom(null);
            }}
            onDragEnd={() => setDragFrom(null)}
          />
        ))}
        {pickedIdx.length > 0 && (
          <div className="row wrap" style={{ gap: 6 }}>
            <button
              className="small danger"
              onClick={() => {
                game.unqueueMany(pickedIdx);
                setPicked(new Set());
              }}
            >
              Take out {pickedIdx.length} ticked {pickedIdx.length === 1 ? 'job' : 'jobs'}
            </button>
            <button className="small" onClick={() => setPicked(new Set())}>
              Untick all
            </button>
          </div>
        )}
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
        <DefaultActivity />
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

interface RowProps {
  job: QueueJob;
  index: number;
  last: boolean;
  estimate: ReturnType<typeof jobEstimate>;
  short: { itemId: string; qty: number }[];
  picked: boolean;
  onPick: () => void;
  dragging: boolean;
  onDragStart: () => void;
  onDrop: () => void;
  onDragEnd: () => void;
}

function JobRow({ job, index, last, estimate, short, picked, onPick, dragging, onDragStart, onDrop, onDragEnd }: RowProps) {
  const game = useGame();
  const name = jobName(job);
  const where =
    job.kind === 'craft' ? SKILLS[SKILL_ACTIONS[job.actionId]?.skill]?.name : job.kind === 'fight' ? 'Fight' : 'Activity';
  const icon = job.kind === 'craft' ? SKILLS[SKILL_ACTIONS[job.actionId]?.skill]?.icon : job.kind === 'fight' ? MONSTERS[job.monsterId]?.icon ?? '⚔️' : '';
  const value = job.kind === 'craft' ? job.made : job.kind === 'fight' ? job.done : job.spent;
  const max = job.kind === 'craft' || job.kind === 'fight' ? job.qty : job.sec;
  const [over, setOver] = useState(false);
  return (
    <div
      className={`spread wrap queue-row${dragging ? ' dragging' : ''}${over ? ' drop-over' : ''}`}
      data-flip={jobId(job)}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(index));
        onDragStart();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onDrop();
      }}
      onDragEnd={onDragEnd}
    >
      <input type="checkbox" aria-label={`Tick ${name}`} checked={picked} onChange={onPick} />
      <span className="col" style={{ gap: 2, flex: '1 1 200px', minWidth: 0 }}>
        <span>
          <span aria-hidden className="faint" style={{ cursor: 'grab' }}>⠿ </span>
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
        {short.length > 0 && (
          <span className="warning-text text-xs">
            Short when its turn comes: {short.map((m) => `${m.qty.toLocaleString()} ${ITEMS[m.itemId]?.name ?? m.itemId}`).join(', ')}
          </span>
        )}
        {job.waiting && <span className="warning-text text-xs">Waiting: {job.waiting}.</span>}
      </span>
      <span className="row" style={{ gap: 4 }}>
        {index > 0 && (
          <button className="small" aria-label={`Move ${name} earlier`} onClick={() => game.moveQueued(index, index - 1)}>
            ↑
          </button>
        )}
        {!last && (
          <button className="small" aria-label={`Move ${name} later`} onClick={() => game.moveQueued(index, index + 1)}>
            ↓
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
            onChange={(e) => {
              const h = Number.parseFloat(e.target.value);
              setHours(Number.isFinite(h) ? h : 0);
            }}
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

/**
 * The queue from any page (a player, 2026-11-21): a button on the top bar with how many jobs wait,
 * opening the same panel over whatever you are browsing, on a phone as on a desktop.
 */
export function QueueButton() {
  const game = useGame();
  const s = game.state;
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  useDialogFocus(panel, () => setOpen(false), open);
  const n = s.activityQueue.length;
  const running = queueRunning(s);
  return (
    <>
      <button
        type="button"
        className={`small${running ? ' jade' : ''}`}
        aria-expanded={open}
        aria-label={`Queue: ${n} ${n === 1 ? 'job' : 'jobs'}${running ? ', running' : ''}`}
        title="The queue"
        onClick={() => setOpen((o) => !o)}
      >
        📜 {n}
      </button>
      {open && (
        // A native dialog, shown without a backdrop so the page stays usable beside it.
        <dialog open className="queue-drawer" aria-label="The queue" ref={panel}>
          <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 4 }}>
            <button type="button" className="small" aria-label="Close the queue" onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>
          <ActivityQueue startOpen />
        </dialog>
      )}
    </>
  );
}

/**
 * What you do when nothing is scheduled: when the queue is done, while every job in it waits its
 * turn, or when an activity stops by itself. Pausing the queue, Stop, and anything you start by hand
 * are yours and are left alone. Away or not, the same.
 */
function DefaultActivity() {
  const game = useGame();
  const s = game.state;
  const open = IDLE_ACTIVITIES.filter((a) => a.id === 'meditate' || (a.id === 'nurtureSoul' ? isUnlocked(s, 'soul') : isUnlocked(s, 'physique')));
  const chosen = s.idleActivity ?? 'meditate';
  const blocked = idleBlocker(game, chosen);
  return (
    <div className="col stack-1">
      <label className="row wrap text-sm" style={{ gap: 6 }}>
        <span className="muted">When nothing is scheduled</span>
        <select aria-label="Default activity" value={chosen} onChange={(e) => game.setIdleActivity(e.target.value as IdleActivity)}>
          {open.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </label>
      <span className="faint text-xs">
        Done when the queue finishes, while every job in it waits to try again, and when an activity stops by itself. Pause, Stop and
        anything you start by hand are left as you chose. The same away as here.
        {chosen !== 'meditate' && (blocked ? ` Now it cannot be done (${blocked.replace(/\.$/, '')}), so you would meditate instead.` : ' If it cannot be done when the time comes, you meditate instead.')}
      </span>
    </div>
  );
}
