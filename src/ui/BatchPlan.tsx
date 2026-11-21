import { ITEMS } from '../data/items';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { queueRoom } from '../engine/systems/activityQueue';
import { planBatch, runsToHold } from '../engine/systems/batchPlan';
import { useState } from 'react';
import { useGame } from './useGame';

/**
 * Plan a batch (engine/systems/batchPlan.ts): every ingredient of so many crafts, what you hold, what
 * is missing and how to make it, and a button that queues the crafts that feed it before the batch.
 * Folded, under the recipe adder: it is there for the batch that needs it.
 */
export function BatchPlan({ actionId, qty, hold, keep = 0, startOpen = false }: { actionId: string; qty: number | null; hold: number | null; keep?: number; startOpen?: boolean }) {
  const game = useGame();
  const s = game.state;
  const def = SKILL_ACTIONS[actionId];
  const [added, setAdded] = useState<number | null>(null);
  if (!def || def.inputs.length === 0) return null;
  const runs = hold !== null ? runsToHold(s, actionId, hold) : Math.max(0, Math.floor(qty ?? 0));
  const plan = planBatch(s, actionId, runs, keep);
  const short = plan.lines.filter((l) => l.short > 0 && l.depth === 0);
  const room = queueRoom(s);
  const ahead = s.activityQueue.length;
  const queueAll = () => {
    // The reserve goes with every job, so the crafts that feed the batch keep it too. All or nothing.
    setAdded(game.queueBatchPlan(actionId, runs, { ...(hold !== null ? { until: hold } : {}), ...(keep > 0 ? { keep } : {}) }));
  };
  return (
    <details className="text-sm" {...(startOpen ? { open: true } : {})}>
      <summary className="muted">
        Plan this batch {runs > 0 ? `(${runs.toLocaleString()} ${runs === 1 ? 'time' : 'times'})` : ''}
        {short.length ? ' · something is missing' : runs > 0 ? ' · you have everything' : ''}
      </summary>
      <div className="col stack-1" style={{ marginTop: 6 }}>
        {runs === 0 && <span className="faint text-xs">You already hold that many.</span>}
        {ahead > 0 && runs > 0 && (
          <span className="faint text-xs">
            Counted after the {ahead} {ahead === 1 ? 'job' : 'jobs'} already queued: what they spend and surely make.
          </span>
        )}
        {plan.lines.map((l, i) => (
          <div key={i} className="col" style={{ paddingLeft: `${l.depth * 1.2}em`, gap: 0 }}>
            <span>
              {ITEMS[l.itemId]?.name ?? l.itemId}: {l.need.toLocaleString()} needed, {l.have.toLocaleString()} held
              {l.short > 0 && <span className="warning-text"> · {l.short.toLocaleString()} missing</span>}
            </span>
            {l.recipe && (
              <span className="faint text-xs">
                Make it: {SKILL_ACTIONS[l.recipe].name} ({SKILLS[SKILL_ACTIONS[l.recipe].skill].name}, level {SKILL_ACTIONS[l.recipe].level}) ×
                {l.runs!.toLocaleString()}
              </span>
            )}
            {l.short > 0 && !l.recipe && <span className="faint text-xs">{l.source ? `Found: ${l.source}` : 'Nothing you make gives it.'}</span>}
            {l.uncertain && <span className="faint text-xs">A job already queued may give some by chance; that is not counted.</span>}
          </div>
        ))}
        {runs > 0 && (
          <div>
            <button className="small" disabled={room < plan.jobs.length + 1} onClick={queueAll}>
              {plan.jobs.length ? `Queue the ${plan.jobs.length} ${plan.jobs.length === 1 ? 'craft' : 'crafts'} it needs, then the batch` : 'Queue the batch'}
            </button>
            {room < plan.jobs.length + 1 && (
              <span className="faint text-xs">
                {' '}
                Needs {plan.jobs.length + 1} places, the queue has {Math.max(0, room)}. Nothing is added until all of it fits.
              </span>
            )}
            {added !== null && (
              <span className="faint text-xs" role="status">
                {' '}
                {added ? `Queued ${added} ${added === 1 ? 'job' : 'jobs'}.` : 'It did not fit; nothing was added.'}
              </span>
            )}
          </div>
        )}
      </div>
    </details>
  );
}
