import { keyed } from './keys';
import { useState } from 'react';
import type { RoutineJob, QueueJob } from '../engine/state';
import { jobName } from '../engine/systems/activityQueue';
import { planRoutine, ROUTINES_MAX } from '../engine/systems/routines';
import { roomFor } from '../engine/supporter';
import { useGame } from './useGame';
import { CloseMark } from './CloseMark';
import { RoutineEffectNote } from './PlanningClarity'; // the Foundations audit, 8 Dec 2026

const nameOf = (r: RoutineJob) => jobName({ ...r, made: 0, done: 0, spent: 0 } as unknown as QueueJob);

/** A routine job in a few words: "Healing Pill ×20", "Gate Lion ×50", "until you hold 200". */
function routineJobText(r: RoutineJob): string {
  if (r.kind === 'craft') return `${nameOf(r)} ${r.until !== undefined ? `until you hold ${r.until.toLocaleString()}` : r.make !== undefined ? `make ${r.make.toLocaleString()}` : `×${r.qty.toLocaleString()}`}`;
  if (r.kind === 'fight') return `${nameOf(r)} ×${r.qty.toLocaleString()}`;
  if (r.kind === 'dungeon') return `${nameOf(r)} ×${r.qty.toLocaleString()} ${r.qty === 1 ? 'run' : 'runs'}`;
  return `${nameOf(r)} ${r.sec > 0 ? `${Math.round((r.sec / 3600) * 10) / 10} h` : 'until it stops'}`;
}

/** What loading would add, said before it is added: the jobs, the supplies it worked out, and what it leaves out. */
function Preview({ jobs, onConfirm, onCancel }: { jobs: RoutineJob[]; onConfirm: () => void; onCancel: () => void }) {
  const game = useGame();
  const plan = planRoutine(game.state, jobs);
  return (
    <div className="col panel text-sm" style={{ gap: 4, padding: 8 }}>
      {plan.jobs.length > 0 ? (
        <span>
          Adds {plan.jobs.length} {plan.jobs.length === 1 ? 'job' : 'jobs'}, worked out from what you hold now:{' '}
          {plan.jobs.map((j) => (j.kind === 'craft' ? `${jobName(j)} ${j.until !== undefined ? `×until ${j.until.toLocaleString()}` : j.make !== undefined ? `make ${j.make.toLocaleString()}` : `×${j.qty.toLocaleString()}`}` : jobName(j))).join(', ')}.
        </span>
      ) : (
        <span className="faint">Nothing to add now.</span>
      )}
      {plan.skipped.length > 0 && (
        <span className="warning-text text-xs">Left out: {plan.skipped.map((s) => `${s.name} (${s.why.replace(/\.$/, '')})`).join('; ')}.</span>
      )}
      {/* The Foundations audit, 8 Dec 2026: what it goes in behind, and what will not run in full. */}
      <RoutineEffectNote plan={plan} />
      {!plan.fits && plan.jobs.length > 0 && <span className="warning-text text-xs">It does not fit in the queue now. Nothing is added unless all of it fits.</span>}
      <span className="row" style={{ gap: 6 }}>
        <button className="small primary" disabled={!plan.fits} onClick={onConfirm}>
          Add {plan.jobs.length || ''}
        </button>
        <button className="small" onClick={onCancel}>
          Cancel
        </button>
      </span>
    </div>
  );
}

/**
 * Routines and Again (the roadmap's stage 52, release 2): the queue kept under a name and loaded later
 * in two presses, and the last craft or hunt queued again in one. Each is planned afresh from what you
 * hold, after the jobs already queued, and shown before it goes in.
 */
export function Routines() {
  const game = useGame();
  const s = game.state;
  const [name, setName] = useState('');
  const [previewing, setPreviewing] = useState<number | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const room = roomFor(ROUTINES_MAX);
  const last = (['craft', 'fight'] as const).map((k) => s.lastJobs[k]).filter((j): j is RoutineJob => !!j);
  if (s.activityQueue.length === 0 && s.routines.length === 0 && last.length === 0) return null;
  return (
    <div className="col stack-1 routines">
      {last.length > 0 && (
        <span className="row wrap text-sm" style={{ gap: 6 }}>
          <span className="muted">Again:</span>
          {last.map((j) => {
            const plan = planRoutine(s, [j]);
            const extra = plan.jobs.length - 1;
            return (
              <button
                key={j.kind}
                className="small"
                disabled={!plan.fits}
                title={
                  plan.fits
                    ? `Adds ${plan.jobs.map((x) => jobName(x)).join(', ')}`
                    : plan.skipped.length
                      ? plan.skipped[0].why
                      : 'It does not fit in the queue now'
                }
                onClick={() => {
                  const n = game.repeatLast(j.kind === 'fight' ? 'fight' : 'craft');
                  setSaid(n ? `Queued ${routineJobText(j)}${n > 1 ? ` and the ${n - 1} ${n === 2 ? 'job' : 'jobs'} that supply it` : ''}.` : 'It could not be queued.');
                }}
              >
                {routineJobText(j)}
                {extra > 0 ? ` (+${extra} to supply it)` : ''}
              </button>
            );
          })}
        </span>
      )}
      <details>
        <summary className="muted text-sm">
          Routines {s.routines.length > 0 ? `(${s.routines.length} of ${room})` : ''}
        </summary>
        <div className="col stack-1" style={{ marginTop: 6 }}>
          {s.routines.length === 0 && <span className="faint text-xs">Keep the queue you have set up under a name, and load it again in two presses another day.</span>}
          {keyed(s.routines, (r) => r.name).map(({ item: r, key, index: i }) => (
            <div key={key} className="col" style={{ gap: 4 }}>
              <span className="spread wrap" style={{ gap: 6 }}>
                <span className="text-sm">
                  <strong>{r.name}</strong>{' '}
                  <span className="faint text-xs">
                    {r.jobs
                      .filter((j) => !(j.kind === 'craft' && j.feeder))
                      .map(routineJobText)
                      .join(', ')}
                  </span>
                </span>
                <span className="row" style={{ gap: 4 }}>
                  <button className="small" aria-expanded={previewing === i} onClick={() => setPreviewing(previewing === i ? null : i)}>
                    Load
                  </button>
                  <button className="small" aria-label={`Delete the routine ${r.name}`} onClick={() => game.deleteRoutine(i)}>
                    <CloseMark />
                  </button>
                </span>
              </span>
              {previewing === i && (
                <Preview
                  jobs={r.jobs}
                  onCancel={() => setPreviewing(null)}
                  onConfirm={() => {
                    const n = game.loadRoutine(i);
                    setSaid(n ? `${r.name}: ${n} ${n === 1 ? 'job' : 'jobs'} queued.` : `${r.name} could not be loaded.`);
                    setPreviewing(null);
                  }}
                />
              )}
            </div>
          ))}
          {s.activityQueue.length > 0 && s.routines.length < room && (
            <span className="row wrap text-sm" style={{ gap: 6 }}>
              <input aria-label="Name for the routine" placeholder="Morning pills" maxLength={32} value={name} onChange={(e) => setName(e.target.value)} style={{ width: '12em' }} />
              <button
                className="small"
                onClick={() => {
                  if (game.saveRoutine(name)) setSaid(`Kept the queue as ${name.trim() || `Routine ${s.routines.length}`}.`);
                  setName('');
                }}
              >
                Keep the queue as a routine
              </button>
            </span>
          )}
          {s.routines.length >= room && <span className="faint text-xs">{room} routines kept. Delete one to keep another.</span>}
        </div>
      </details>
      {said && (
        <span className="faint text-xs" role="status">
          {said}
        </span>
      )}
    </div>
  );
}
