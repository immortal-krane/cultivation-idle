import { DraftNumber } from './DraftNumber';
import { RemindJobEnd } from './FoundationsReminders'; // the Foundations audit, 8 Dec 2026
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { RestockDue } from './Restock';
import { onOpenQueueDrawer } from './queueDrawer';
import { Routines } from './Routines';
import { useFlip } from './useFlip';
import { DAO_CATEGORIES, DAOS, daosIn, type DaoId } from '../data/daos';
import { MONSTERS } from '../data/combat';
import { dungeonDrops } from '../data/dungeons';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import type { IdleActivity, QueueJob, TimedActivity } from '../engine/state';
import { feedPlan, queueShortages } from '../engine/systems/batchPlan';
import { queueOutlook } from '../engine/systems/queueOutlook';
import { usableSources } from '../engine/systems/codex';
import { haveForCost } from '../engine/systems/inventory';
import { useGo } from './go';
import { setReturnTrip } from './returnTrip';
import { IDLE_ACTIVITIES, idleBlocker, queueRoom, jobEstimate, jobName, jobProgress, QUEUE_MAX, queueRunning, queueWaiting, TIMED_ACTIVITIES, TIMED_JOB_MAX_HOURS, timedHoursProblem } from '../engine/systems/activityQueue';
import { ITEMS } from '../data/items';
import { queueMarketBuys } from '../engine/systems/settlement';
import { about, fmt } from './format';
import { contemplateBlocker, uniqueDaoDef } from '../engine/systems/dao';
import { isUnlocked } from '../engine/systems/tutorial';
import { roomFor } from '../engine/supporter';
import { Bar } from './components';
import { dropMove, editorHours, queueEndingText } from './queueLogic';
import { useDialogFocus } from './useDialogFocus';
import { useGame } from './useGame';
import { CloseMark } from './CloseMark';
import { offerUndo } from './undo';
// The Foundations audit, 8 Dec 2026: funded now, expected, next.
import { FundingNote, OutlookFunding } from './PlanningClarity';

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
  // Tracked by the job itself, not its place: the queue moves on while you drag.
  const [dragJob, setDragJob] = useState<QueueJob | null>(null);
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
      <div className="col stack-2">
        <Outlook />
        <span className="faint text-xs">
          Up to {room} jobs, crafts, fights and activities alike, done in turn, away or not. When one is done, or can go no further, the next
          begins; one that cannot go on yet waits at the back with its reason, and is tried again as soon as what it needs arrives, or every minute. {queueEndingText(s.idleActivity, idleBlocker(game, s.idleActivity ?? 'meditate'))} Starting anything by hand, or losing a fight, pauses the queue. Times are estimates.
        </span>
        {q.length > 1 && (
          <span className="faint text-xs">Drag a job to move it, or use its arrows. Tick jobs to take several out at once.</span>
        )}
        {/* The rows alone are measured for the glide: the outlook above them names the next job, and a
            longer name wrapping onto a second line on a phone sent every row gliding (2026-12-14). */}
        <div className="col stack-2" ref={list}>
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
              dragging={dragJob === job}
              onDragStart={() => setDragJob(job)}
              onDrop={() => {
                const move = dropMove(q, dragJob, job);
                if (move) game.moveQueued(move.from, move.to);
                setDragJob(null);
              }}
              onDragEnd={() => setDragJob(null)}
            />
          ))}
        </div>
        {pickedIdx.length > 0 && (
          <div className="row wrap" style={{ gap: 6 }}>
            <button
              className="small danger"
              onClick={() => {
                const taken = pickedIdx.map((index) => ({ index, job: structuredClone(q[index]) }));
                game.unqueueMany(pickedIdx);
                setPicked(new Set());
                offerUndo(`${taken.length === 1 ? 'A job was' : `${taken.length} jobs were`} taken out of the queue.`, () => game.requeue(taken));
              }}
            >
              Take out {pickedIdx.length} ticked {pickedIdx.length === 1 ? 'job' : 'jobs'}
            </button>
            <button className="small" onClick={() => setPicked(new Set())}>
              Untick all
            </button>
          </div>
        )}
        <Routines />
        <RestockDue />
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
  return job.kind === 'craft' ? job.made > 0 : job.kind === 'fight' || job.kind === 'dungeon' ? job.done > 0 : job.spent > 0;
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
    job.kind === 'craft' ? SKILLS[SKILL_ACTIONS[job.actionId]?.skill]?.name : job.kind === 'fight' ? 'Fight' : job.kind === 'dungeon' ? 'Dungeon' : 'Activity';
  const icon = job.kind === 'craft' ? SKILLS[SKILL_ACTIONS[job.actionId]?.skill]?.icon : job.kind === 'fight' ? MONSTERS[job.monsterId]?.icon ?? '⚔️' : job.kind === 'dungeon' ? '🏯' : '';
  // Make (Alexandregd): the bar is what this job has made of what was asked, not the times it ran.
  const value = job.kind === 'craft' ? (job.make !== undefined ? (job.produced ?? 0) : job.made) : job.kind === 'fight' && job.make ? (job.got ?? 0) : job.kind === 'fight' || job.kind === 'dungeon' ? job.done : job.spent;
  const max = job.kind === 'timed' ? job.sec : job.kind === 'craft' && job.make !== undefined ? job.make : job.kind === 'fight' && job.make ? job.make.qty : job.qty;
  const [over, setOver] = useState(false);
  const [editing, setEditing] = useState(false);
  const toGo =
    job.kind === 'craft' && job.make !== undefined
      ? (job.produced ?? 0) > 0 ? Math.max(0, job.make - (job.produced ?? 0)) : 0
      : job.kind === 'craft' && job.until === undefined && job.made > 0 ? job.qty - job.made : (job.kind === 'fight' || job.kind === 'dungeon') && job.done > 0 ? job.qty - job.done : 0;
  return (
    <div
      className={`spread wrap queue-row${dragging ? ' dragging' : ''}${over ? ' drop-over' : ''}`}
      data-flip={jobId(job)}
      draggable={!editing}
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
          {toGo > 0 ? `${toGo.toLocaleString()} ${job.kind === 'craft' && job.make !== undefined ? 'more to make' : 'to go'} · ` : ''}
          {estimate.sec !== null && estimate.sec > 0 ? `${about(estimate.sec)} left` : ''}
          {job.kind === 'craft' && job.keep ? `${estimate.sec ? ' · ' : ''}keeps ${job.keep.toLocaleString()} of each ingredient` : ''}
          {(job.kind === 'fight' || job.kind === 'dungeon') && job.keepHeal ? `${estimate.sec ? ' · ' : ''}stops at your last ${job.keepHeal.toLocaleString()} healing` : ''}
        </span>
        {/* The Foundations audit, 8 Dec 2026: funded now, expected, and what pays for the rest; the plain shortage if it cannot be told. */}
        {short.length > 0 && (
          <FundingNote index={index}>
          <span className="warning-text text-xs">
            Short when its turn comes: {short.map((m) => `${m.qty.toLocaleString()} ${ITEMS[m.itemId]?.name ?? m.itemId}`).join(', ')}
          </span>
          </FundingNote>
        )}
        {job.waiting && <span className="warning-text text-xs">Waiting: {job.waiting}.</span>}
        {(job.waiting || short.length > 0) && <StuckHelp job={job} index={index} />}
        {editing && <JobEditor job={job} index={index} onDone={() => setEditing(false)} />}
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
        <button className="small" aria-expanded={editing} aria-label={`Change ${name}`} onClick={() => setEditing((e) => !e)}>
          ✎
        </button>
        <button className="small" aria-label={`Take ${name} out of the queue`} onClick={() => {
          const taken = [{ index, job: structuredClone(job) }];
          game.unqueue(index);
          offerUndo(`${name} was taken out of the queue.`, () => game.requeue(taken));
        }}>
          <CloseMark />
        </button>
      </span>
    </div>
  );
}

/**
 * Change a queued job without taking it out (roadmap stage 52): a craft's times, "until I hold" and
 * reserve, a fight's kills, healing kept and the drop it hunts for, a timed job's hours. Saved only
 * when you press Change, so typing never half-changes a job under way.
 */
function JobEditor({ job, index, onDone }: { job: QueueJob; index: number; onDone: () => void }) {
  const game = useGame();
  const [mode, setMode] = useState<'times' | 'make' | 'until'>(job.kind === 'craft' && job.until !== undefined ? 'until' : job.kind === 'craft' && job.make !== undefined ? 'make' : 'times');
  const [qty, setQty] = useState(job.kind === 'craft' ? (job.until ?? job.make ?? job.qty) : job.kind === 'timed' ? editorHours(job.sec) : job.qty);
  const [touched, setTouched] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [keep, setKeep] = useState(job.kind === 'craft' ? (job.keep ?? 0) : job.kind === 'timed' ? 0 : (job.keepHeal ?? 0));
  const drops = job.kind === 'fight' ? (MONSTERS[job.monsterId]?.loot ?? []).map((l) => l.itemId) : job.kind === 'dungeon' ? dungeonDrops(job.dungeonId) : [];
  const [huntItem, setHuntItem] = useState(job.kind === 'fight' ? (job.make?.itemId ?? job.until?.itemId ?? '') : job.kind === 'dungeon' ? (job.until?.itemId ?? '') : '');
  const [huntQty, setHuntQty] = useState(job.kind === 'fight' ? (job.make?.qty ?? job.until?.qty ?? 10) : job.kind === 'dungeon' ? (job.until?.qty ?? 10) : 10);
  // A fight's drop: make so many from its kills, or hunt until you hold so many.
  const [huntMode, setHuntMode] = useState<'make' | 'until'>(job.kind === 'fight' && job.until ? 'until' : 'make');
  const num = (v: string) => Math.max(0, Number(v) || 0);
  const save = () => {
    if (job.kind === 'craft') game.editQueued(index, mode === 'until' ? { until: qty, keep } : mode === 'make' ? { make: qty, keep } : { until: null, make: null, qty, keep });
    else if (job.kind === 'fight') {
      const drop = huntItem ? { itemId: huntItem, qty: huntQty } : null;
      game.editQueued(index, { qty, keepHeal: keep, hunt: huntMode === 'until' ? drop : null, huntMake: huntMode === 'make' ? drop : null });
    } else if (job.kind === 'dungeon') game.editQueued(index, { qty, keepHeal: keep, hunt: huntItem ? { itemId: huntItem, qty: huntQty } : null });
    else if (touched) {
      // Untouched, the job keeps its length exactly; typed, it must be a length a job can have.
      const why = timedHoursProblem(job.activity, qty, job.sec);
      if (why) return setProblem(why);
      game.editQueued(index, { hours: qty });
    }
    onDone();
  };
  const name = jobName(job);
  return (
    <span className="row wrap text-sm queue-edit" role="group" aria-label={`Change ${name}`} style={{ gap: 6 }}>
      {job.kind === 'craft' && (
        <select aria-label="How long" value={mode} onChange={(e) => setMode(e.target.value as 'times' | 'make' | 'until')}>
          <option value="times">times</option>
          <option value="make">make</option>
          <option value="until">until I hold</option>
        </select>
      )}
      <input
        type="number"
        min={job.kind === 'timed' ? 0 : 1}
        step={job.kind === 'timed' ? 0.5 : 1}
        aria-label={job.kind === 'craft' ? (mode === 'times' ? 'How many times' : mode === 'make' ? 'How many to make' : 'How many to hold') : job.kind === 'fight' ? 'Kills at most' : job.kind === 'dungeon' ? 'Runs at most' : 'Hours (0: until it stops by itself)'}
        value={qty}
        onChange={(e) => {
          setQty(num(e.target.value));
          setTouched(true);
          setProblem(null);
        }}
        style={{ width: '6em' }}
      />
      <span className="muted">{job.kind === 'fight' ? 'kills' : job.kind === 'dungeon' ? 'runs' : job.kind === 'timed' ? 'hours' : ''}</span>
      {job.kind !== 'timed' && (
        <label className="row" style={{ gap: 4 }}>
          <span className="muted">{job.kind === 'craft' ? 'keep at least' : 'stop at my last'}</span>
          <DraftNumber live min={0} aria-label={job.kind === 'craft' ? 'Keep at least, of each ingredient' : 'Stop at my last healing items'} value={keep} onCommit={setKeep} style={{ width: '5em' }} />
          <span className="muted">{job.kind === 'craft' ? 'of each ingredient' : 'healing'}</span>
        </label>
      )}
      {(job.kind === 'fight' || job.kind === 'dungeon') && drops.length > 0 && (
        <label className="row" style={{ gap: 4 }}>
          {job.kind === 'fight' ? (
            <select aria-label="Make or hold the drop" value={huntMode} onChange={(e) => setHuntMode(e.target.value as 'make' | 'until')}>
              <option value="make">make</option>
              <option value="until">until I hold</option>
            </select>
          ) : (
            <span className="muted">until I hold</span>
          )}
          <DraftNumber live min={1} aria-label={huntMode === 'make' && job.kind === 'fight' ? 'How many of the drop to make' : 'How many of the drop to hold'} value={huntQty} disabled={!huntItem} onCommit={setHuntQty} style={{ width: '5em' }} />
          <select aria-label="Drop to hunt for" value={huntItem} onChange={(e) => setHuntItem(e.target.value)}>
            <option value="">any drop (kills only)</option>
            {drops.map((id) => (
              <option key={id} value={id}>
                {ITEMS[id]?.name ?? id}
              </option>
            ))}
          </select>
        </label>
      )}
      {problem && (
        <span className="text-xs" role="alert">
          {problem}
        </span>
      )}
      <button className="small primary" onClick={save}>
        Change
      </button>
      <button className="small" onClick={onDone}>
        Cancel
      </button>
    </span>
  );
}

/**
 * Can you log off now (the roadmap's stage 52)? What runs now, what is next, and the first thing that
 * will stop the queue, said by kind: work that finishes, a supply that runs short first, or a job that
 * waits on you. Only the last asks you to come back. Times are estimates, as everywhere in the queue.
 */
function Outlook() {
  const game = useGame();
  const o = queueOutlook(game);
  if (!o) return null;
  const when = (sec: number | null) => (sec && sec > 0 ? `in ${about(sec)}` : 'now');
  const { stop } = o;
  const line =
    stop.kind === 'done'
      ? `Done ${when(stop.sec)}, then ${o.after.charAt(0).toLowerCase() + o.after.slice(1)}. Nothing here needs you.`
      : stop.kind === 'runsOut'
        ? stop.sec && stop.sec > 0
          ? `Runs for ${about(stop.sec)}, then ${stop.text}. Plan it before you go.`
          : `${stop.text.charAt(0).toUpperCase() + stop.text.slice(1)} now. Plan it before you go.`
        : stop.kind === 'open'
          ? `${stop.sec && stop.sec > 0 ? `In ${about(stop.sec)}, ` : ''}${stop.text}. Nothing here needs you.`
          : o.paused
            ? `${stop.text}.`
            : `${stop.sec && stop.sec > 0 ? `In ${about(stop.sec)}: ` : ''}${stop.text}. This needs you.`;
  const tone = stop.kind === 'done' || stop.kind === 'open' ? 'jade' : 'warning-text';
  return (
    <div className="col queue-outlook" style={{ gap: 2 }}>
      {o.now && (
        <span className="text-sm">
          Now: {o.now.name}
          {o.now.sec !== null && o.now.sec > 0 ? `, ${about(o.now.sec)} left` : ''}
          {o.next ? ` · Next: ${o.next}` : ''}{' '}
          {/* A reminder for this job alone, if you want one (the Foundations audit, 8 Dec 2026). */}
          <RemindJobEnd />
        </span>
      )}
      <span className={`text-sm ${tone}`}>{line}</span>
      {/* The Foundations audit, 8 Dec 2026: the craft that runs short, counted as its card counts it. */}
      {stop.kind === 'runsOut' && <OutlookFunding />}
    </div>
  );
}

/**
 * A stuck job mends itself from its row (the roadmap's stage 52): what it lacks and how many, the
 * crafts that would make it queued just before it, the place a found or bought ingredient comes from,
 * and a try now. A paused queue stays paused: nothing here starts it.
 */
function StuckHelp({ job, index }: { job: QueueJob; index: number }) {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const plan = job.kind === 'craft' ? feedPlan(s, index) : null;
  const missing = plan ? plan.lines.filter((l) => l.depth === 0 && l.short > 0) : [];
  const found = missing.find((l) => !l.recipe);
  const source = found ? usableSources(s, found.itemId).find((src) => src.ok && src.page) : undefined;
  const room = queueRoom(s);
  const waiting = queueWaiting(s);
  const market = job.kind === 'craft' ? queueMarketBuys(s, index) : null;
  const canBuy = !!market && market.buys.length > 0;
  if (!plan?.jobs.length && !source && !canBuy && !(waiting && job.waiting)) return null;
  return (
    <span className="row wrap text-xs" style={{ gap: 6 }}>
      {missing.length > 0 && (
        <span className="faint">Missing: {missing.map((l) => `${l.short.toLocaleString()} ${ITEMS[l.itemId]?.name ?? l.itemId}`).join(', ')}</span>
      )}
      {plan && plan.jobs.length > 0 && (
        <button
          className="small"
          disabled={room < plan.jobs.length}
          title={room < plan.jobs.length ? `Needs ${plan.jobs.length} places, the queue has ${Math.max(0, room)}` : 'Queued just before this job'}
          onClick={() => game.queueFeeders(index)}
        >
          Plan the missing ({plan.jobs.length} {plan.jobs.length === 1 ? 'job' : 'jobs'})
        </button>
      )}
      {found && source && (
        <button
          className="small"
          title={source.text}
          onClick={() => {
            setReturnTrip({ label: `${jobName(job)} in the queue`, queue: true, itemId: found.itemId, need: haveForCost(s, found.itemId) + found.short });
            go(source.to ?? source.page!, source.focus);
          }}
        >
          Go: {source.hint}
        </button>
      )}
      {/* At this market's prices, the whole cost on the button before anything is spent. */}
      {market && canBuy && (
        <>
          <button
            className="small"
            disabled={s.spiritStones < market.cost}
            title="Bought at the market where you stand"
            onClick={() => {
              for (const b of market.buys) game.buyGoods(b.itemId, b.qty);
              // As planning the missing does: a queue that was waiting goes on at once.
              if (queueWaiting(game.state)) game.runQueue();
            }}
          >
            Buy what&rsquo;s missing: {market.buys.map((b) => `${b.qty.toLocaleString()} ${ITEMS[b.itemId]?.name ?? b.itemId}`).join(', ')} for 💠 {fmt(market.cost)}
          </button>
          {s.spiritStones < market.cost && <span className="faint">You have 💠 {fmt(s.spiritStones)}.</span>}
        </>
      )}
      {waiting && job.waiting && (
        <button className="small" onClick={() => game.runQueue()}>
          Try now
        </button>
      )}
    </span>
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
  const problem = timedHoursProblem(activity, toEnd ? 0 : hours);
  const ok = !problem && (activity !== 'contemplate' || !!chosenDao);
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
          {/* By kind, as the Dao page lists them: one run of every Dao you can sit with was a long list to read down. */}
          {DAO_CATEGORIES.map((c) => {
            const inIt = daosIn(c.id).filter((id) => daos.includes(id));
            if (inIt.length === 0) return null;
            return (
              <optgroup key={c.id} label={c.name}>
                {inIt.map((id) => (
                  <option key={id} value={id}>
                    {DAOS[id].name}
                  </option>
                ))}
              </optgroup>
            );
          })}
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
      {problem && (
        <span className="text-xs" role="alert">
          {problem}
        </span>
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
  useEffect(() => onOpenQueueDrawer(() => setOpen(true)), []);
  const panel = useRef<HTMLDialogElement>(null);
  // The panel only exists while open, so focus setup waits for it; the page beside it stays usable,
  // so Tab is not trapped (Escape closes it and focus goes back to the opener).
  useDialogFocus(panel, () => setOpen(false), true, { present: open, trap: false });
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
              <CloseMark />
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
