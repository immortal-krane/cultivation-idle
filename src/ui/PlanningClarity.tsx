import type { ReactNode } from 'react';
import { ITEMS } from '../data/items';
import type { RoutinePlan } from '../engine/systems/routines';
import { queueShortages } from '../engine/systems/queueProjection';
import { batchFunding, behindText, fundingLine, queuedFunding, routineEffect, spendableMatters, spendableStones } from '../engine/systems/planningClarity';
import { duration, fmtInt } from './format';
import { useGame } from './useGame';

// The Foundations audit, 8 Dec 2026: the planning lines (engine/systems/planningClarity.ts) as the
// queue, the batch plan, the outlook, the away report, a routine's load and a purchase show them.

/** A queued craft's batches paid for now, what they should give, and what pays for the rest. */
export function FundingNote({ index, className = 'warning-text', children = null }: { index: number; className?: string; children?: ReactNode }) {
  const f = queuedFunding(useGame().state, index);
  if (!f) return <>{children}</>;
  return <span className={`${className} text-xs`}>{fundingLine(f)}</span>;
}

/** The same line for a batch being planned, before anything that would feed it is queued. */
export function BatchFundingNote({ actionId, runs, keep }: { actionId: string; runs: number; keep: number }) {
  const f = batchFunding(useGame().state, actionId, runs, keep);
  if (!f) return null;
  return <span className={`text-xs ${f.funded >= f.wanted ? 'faint' : 'warning-text'}`}>{fundingLine(f)}</span>;
}

/** The outlook's stopping craft: the first one short when its turn comes, named as the queue names it. */
export function OutlookFunding() {
  const s = useGame().state;
  const index = queueShortages(s).findIndex((m) => m.length > 0);
  if (index < 0) return null;
  const f = queuedFunding(s, index);
  if (!f) return null;
  return (
    <span className="warning-text text-xs">
      {f.job}: {fundingLine(f)}
    </span>
  );
}

/** The away report's stuck craft, by the same count as its queue card. */
export function AwayFunding() {
  const s = useGame().state;
  const index = s.activityQueue.findIndex((j, i) => j.kind === 'craft' && (queuedFunding(s, i)?.next ?? null) !== null);
  if (index < 0) return null;
  const f = queuedFunding(s, index)!;
  return (
    <p className="text-sm warning-text">
      {f.job}: {fundingLine(f)}
    </p>
  );
}

/** Before loading a routine: what it goes in behind (nothing is replaced), and what will not run. */
export function RoutineEffectNote({ plan }: { plan: RoutinePlan }) {
  const e = routineEffect(useGame().state, plan);
  if (plan.jobs.length === 0) return null;
  return (
    <>
      <span className="faint text-xs">{e.behind.length ? `Replaces nothing: it goes in after ${behindText(e.behind)}.` : 'Replaces nothing: the queue is empty.'}</span>
      {e.cannot.length > 0 && <span className="warning-text text-xs">Cannot run in full: {e.cannot.join('; ')}.</span>}
    </>
  );
}

/** Beside a purchase: the stones you can spend without breaking a promise, and a fee coming up. */
export function SpendableNote({ exceptLot }: { exceptLot?: number }) {
  const sp = spendableStones(useGame().state, exceptLot);
  if (!spendableMatters(sp)) return null;
  const held = sp.promised.map((p) => `${fmtInt(p.stones)} on your lead for ${p.label}`).join(', ');
  return (
    <span className="faint text-xs">
      Spendable {fmtInt(sp.spendable)} of {fmtInt(sp.have)} stones{held ? `: ${held}, paid when the hall closes` : ''}.
      {sp.due ? ` Your ${ITEMS[sp.due.itemId]?.name ?? 'standing'} order takes ${fmtInt(sp.due.stones)} in ${duration(sp.due.inSec)}.` : ''}
    </span>
  );
}
