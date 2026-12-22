import { ITEMS } from '../data/items';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { queueRoom } from '../engine/systems/activityQueue';
import { planBatch, runsToHold, batchJobs } from '../engine/systems/batchPlan';
import { useState } from 'react';
import { usableSources } from '../engine/systems/codex';
import { haveForCost } from '../engine/systems/inventory';
import { guFoodAfter } from '../engine/systems/gu';
import { FOOD_WARNING_DAYS } from '../data/gu';
import { DAY_REAL_SEC } from '../data/time';
import { duration } from './format';
import { useGo } from './go';
import { setReturnTrip } from './returnTrip';
import { useGame } from './useGame';
import { planGathering } from '../engine/systems/puppetGather';
import { ConfirmButton } from './components';
import { BatchFundingNote } from './PlanningClarity'; // the Foundations audit, 8 Dec 2026

/**
 * Plan a batch (engine/systems/batchPlan.ts): every ingredient of so many crafts, what you hold, what
 * is missing and how to make it, and a button that queues the crafts that feed it before the batch.
 * Folded, under the recipe adder: it is there for the batch that needs it.
 */
export function BatchPlan({
  actionId,
  qty,
  hold,
  make = null,
  keep = 0,
  startOpen = false,
  where = 'adder',
}: {
  actionId: string;
  qty: number | null;
  hold: number | null;
  /** Make so many from the batch (Alexandregd): planned as the runs that many take, a batch at a time. */
  make?: number | null;
  keep?: number;
  startOpen?: boolean;
  /** Where the plan is being made, so Back from a source returns to it (ui/returnTrip.ts). */
  where?: 'adder' | 'card';
}) {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const def = SKILL_ACTIONS[actionId];
  const [added, setAdded] = useState<number | null>(null);
  if (!def || def.inputs.length === 0) return null;
  const per = Math.max(1, def.outputs[0]?.qty ?? 1);
  const runs = hold !== null ? runsToHold(s, actionId, hold) : make !== null ? Math.max(0, Math.ceil(Math.floor(make) / per)) : Math.max(0, Math.floor(qty ?? 0));
  const plan = planBatch(s, actionId, runs, keep);
  const short = plan.lines.filter((l) => l.short > 0 && l.depth === 0);
  const room = queueRoom(s);
  // Every job it would add, the batch split at the job size as it will be (batchPlan.ts, batchJobs).
  const needs = batchJobs(plan, actionId, hold !== null ? { qty: 1, until: hold } : make !== null ? { qty: runs, make } : { qty: runs }).length;
  const ahead = s.activityQueue.length;
  // Off to where a missing ingredient comes from, with the way back to this plan as it stands.
  const toSource = (itemId: string, short: number, src: { page: string | null; to?: string; focus?: string }) => {
    const amountNow = hold ?? make ?? qty ?? 0;
    setReturnTrip({
      label: `${def.name} ×${amountNow.toLocaleString()}`,
      page: `skill:${def.skill}`,
      focus: where === 'card' ? `recipe:${actionId}` : 'queue-adder',
      itemId,
      need: haveForCost(s, itemId) + short,
      restore: { actionId, mode: hold !== null ? 'until' : make !== null ? 'make' : 'times', qty: amountNow, keep, where },
    });
    go(src.to ?? src.page!, src.focus);
  };
  const queueAll = () => {
    // The reserve goes with every job, so the crafts that feed the batch keep it too. All or nothing.
    setAdded(game.queueBatchPlan(actionId, runs, { ...(hold !== null ? { until: hold } : {}), ...(make !== null ? { make } : {}), ...(keep > 0 ? { keep } : {}) }));
  };
  return (
    <details className="text-sm" {...(startOpen ? { open: true } : {})}>
      <summary className="muted">
        Plan this batch {runs > 0 ? `(${make !== null ? `make ${Math.floor(make).toLocaleString()}, about ` : ''}${runs.toLocaleString()} ${runs === 1 ? 'time' : 'times'})` : ''}
        {short.length ? ' · something is missing' : runs > 0 ? ' · you have everything' : ''}
      </summary>
      <div className="col stack-1" style={{ marginTop: 6 }}>
        {runs === 0 && <span className="faint text-xs">You already hold that many.</span>}
        {/* The Foundations audit, 8 Dec 2026: funded now, expected, and what pays for the rest, as the queue card says it. */}
        <BatchFundingNote actionId={actionId} runs={runs} keep={keep} />
        {ahead > 0 && runs > 0 && (
          <span className="faint text-xs">
            Counted after the {ahead} {ahead === 1 ? 'job' : 'jobs'} already queued: what they spend and surely make.
          </span>
        )}
        {plan.lines.map((l, i) => (
          <div key={i} className="col" style={{ paddingLeft: `${l.depth * 1.2}em`, gap: 0 }}>
            {/* What is needed and what is missing, then what you actually hold and the reserve kept back,
                said the same way as the bar that takes you to fetch it (ReturnBar.tsx). It used to read
                "1 held" for what was free after the reserve, beside a bar saying 4 and a ring holding 6. */}
            <span>
              {ITEMS[l.itemId]?.name ?? l.itemId}: {l.need.toLocaleString()} needed
              {l.short > 0 && <span className="warning-text"> · {l.short.toLocaleString()} missing</span>}
              {l.depth === 0 && (
                <span className="faint">
                  {' '}
                  (you hold {haveForCost(s, l.itemId).toLocaleString()}
                  {keep > 0 && `, keeping ${keep.toLocaleString()}`})
                </span>
              )}
            </span>
            {l.recipe && (
              <span className="row wrap text-xs" style={{ gap: 6 }}>
                <span className="faint">
                  Make it: {SKILL_ACTIONS[l.recipe].name} ({SKILLS[SKILL_ACTIONS[l.recipe].skill].name}, level {SKILL_ACTIONS[l.recipe].level}) ×
                  {l.runs!.toLocaleString()}
                </span>
                {l.short > 0 && l.depth === 0 && (
                  <button
                    className="small"
                    aria-label={`Go to ${SKILL_ACTIONS[l.recipe].name} in ${SKILLS[SKILL_ACTIONS[l.recipe].skill].name}`}
                    onClick={() => toSource(l.itemId, l.short, { page: `skill:${SKILL_ACTIONS[l.recipe!].skill}`, focus: `recipe:${l.recipe}` })}
                  >
                    Go
                  </button>
                )}
              </span>
            )}
            {l.short > 0 && !l.recipe && <ShortSource itemId={l.itemId} short={l.short} onGo={(src) => toSource(l.itemId, l.short, src)} />}
            {(() => {
              // Your Gu eat from the same stock (systems/gu.ts): say what this batch leaves them.
              const gu = l.have > 0 ? guFoodAfter(s, l.itemId, l.have) : null;
              if (!gu) return null;
              return (
                <span className={`text-xs ${gu.days < FOOD_WARNING_DAYS ? 'warning-text' : 'faint'}`}>
                  Your Gu eat {gu.perDay.toLocaleString()} a day: {gu.days > 0 ? `after this, ${duration(gu.days * DAY_REAL_SEC)} of their food is left.` : 'this spends all of their food.'}
                </span>
              );
            })()}
            {l.uncertain && <span className="faint text-xs">A job already queued may give some, but not surely (a chance, or a fire that can ruin the batch); that is not counted.</span>}
          </div>
        ))}
        {short.length > 0 && <GatherWithPuppets actionId={actionId} runs={runs} keep={keep} />}
        {runs > 0 && (
          <div>
            <button className="small" disabled={room < needs} onClick={queueAll}>
              {plan.jobs.length ? `Queue the ${plan.jobs.length} ${plan.jobs.length === 1 ? 'craft' : 'crafts'} it needs, then the batch` : 'Queue the batch'}
            </button>
            {room < needs && (
              <span className="faint text-xs">
                {' '}
                Needs {needs} places, the queue has {Math.max(0, room)}. Nothing is added until all of it fits.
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

/** Sends the worker puppets for what the batch is short of (engine/systems/puppetGather.ts). */
function GatherWithPuppets({ actionId, runs, keep }: { actionId: string; runs: number; keep: number }) {
  const game = useGame();
  const s = game.state;
  const [sent, setSent] = useState<number | null>(null);
  if (!s.puppets.workers.some((w) => w.puppet)) return null;
  const plan = planGathering(game, planBatch(s, actionId, runs, keep));
  if (!plan.posts.length && !plan.already) return null;
  const taken = plan.posts.filter((p) => p.from);
  const n = plan.posts.length;
  const label = `Send ${n} ${n === 1 ? 'puppet' : 'puppets'} to gather what is missing`;
  const send = () => setSent(game.gatherForBatch(actionId, runs, keep));
  const names = (ids: string[]) => ids.map((id) => ITEMS[id]?.name ?? id).join(', ');
  return (
    <div className="col" style={{ gap: 2 }}>
      {n > 0 && (
        <span>
          {taken.length > 0 ? (
            <ConfirmButton
              className="small"
              question={`${taken.length} of them ${taken.length === 1 ? 'is' : 'are'} busy: ${[...new Set(taken.map((p) => SKILL_ACTIONS[p.from!]?.name ?? p.from!))].join(', ')}. Send them to gather ${names([...new Set(plan.posts.map((p) => p.itemId))])} instead?`}
              confirm="Send them"
              onConfirm={send}
            >
              {label}
            </ConfirmButton>
          ) : (
            <button className="small" onClick={send}>
              {label}
            </button>
          )}
        </span>
      )}
      <span className="faint text-xs" role="status">
        {sent ? `${sent} sent. They stay on it until you set them to something else. ` : ''}
        {plan.already > 0 && `${plan.already} ${plan.already === 1 ? 'puppet is' : 'puppets are'} gathering for this batch. `}
        {plan.waiting.length > 0 && `No puppet free for: ${names(plan.waiting)}. `}
        {plan.left.length > 0 && `Not something your puppets can gather: ${names(plan.left)}.`}
      </span>
    </div>
  );
}

/** Where a missing ingredient comes from, with Go to the first source you can use now. */
function ShortSource({ itemId, short, onGo }: { itemId: string; short: number; onGo: (src: { page: string | null; to?: string; focus?: string }) => void }) {
  const game = useGame();
  const all = usableSources(game.state, itemId);
  if (all.length === 0) return <span className="faint text-xs">Nothing you make gives it, and no place hands it out.</span>;
  const best = all[0];
  const more = all.length - 1;
  return (
    <span className="row wrap text-xs" style={{ gap: 6 }}>
      {best.ok && best.page ? (
        <>
          <button className="small" title={best.text} onClick={() => onGo(best)}>
            Go: {best.hint}
          </button>
          {/* A drop is a chance, and a recipe or shelf you cannot fund yet waits: each said apart. */}
          {best.chance && <span className="faint">by chance, not surely</span>}
          {best.now === false && best.wait && <span className="faint">({quiet(best.wait)})</span>}
        </>
      ) : (
        <span className="faint">
          {best.hint}
          {best.why ? ` (${quiet(best.why)})` : ''}
        </span>
      )}
      <span className="faint">for the {short.toLocaleString()} missing</span>
      {more > 0 && (
        <details className="faint">
          <summary>{more} more {more === 1 ? 'source' : 'sources'}</summary>
          <span className="col" style={{ gap: 2 }}>
            {all.slice(1).map((src, i) =>
              src.ok && src.page ? (
                <button key={i} className="small" style={{ alignSelf: 'flex-start' }} title={src.text} onClick={() => onGo(src)}>
                  Go: {src.hint}
                </button>
              ) : (
                <span key={i}>
                  {src.hint}
                  {src.why ? ` (${quiet(src.why)})` : ''}
                </span>
              ),
            )}
          </span>
        </details>
      )}
    </span>
  );
}

/** A reason in the middle of a sentence: its first letter small, no full stop. Names keep their capitals. */
const quiet = (why: string) => (why.charAt(0).toLowerCase() + why.slice(1)).replace(/\.$/, '');
