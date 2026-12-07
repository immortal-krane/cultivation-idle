import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import type { OfflineSummary } from '../engine/game';
import type { QueueJob } from '../engine/state';
import { jobName, jobProgress } from '../engine/systems/activityQueue';
import type { AwayQueue } from '../engine/systems/awayQueue';
import { usableSources } from '../engine/systems/codex';
import { haveForCost } from '../engine/systems/inventory';
import { duration, fmt } from './format';
import { useGo } from './go';
import { openQueueDrawer } from './queueDrawer';
import { setReturnTrip } from './returnTrip';
import { useGame } from './useGame';
import { setAwayOpened, useAwayOpened } from './awayOpened';
import { CloseMark } from './CloseMark';

// Coming back (the interface review, 2026-11-24, brief 4): the away report opens with what became
// of the queue in one line, and the one thing to do about it beside it. The full report is under it
// as before. An absence with nothing to say (summary.quiet) is a line over the page instead of a
// window (AwayNote), with the report a press away.

// Counts in full while they are readable (4,952 of 9,000), shortened past a million.
const n = (x: number) => (Math.abs(x) < 1e6 ? Math.floor(x).toLocaleString() : fmt(x, 0));

/** A craft's runs as what it makes: "12 of 20 Minor Healing Pill", or the job's own count otherwise. */
function howFar(job: QueueJob): string {
  if (job.kind === 'craft') {
    const def = SKILL_ACTIONS[job.actionId];
    const out = def?.outputs[0];
    const per = out?.qty ?? 1;
    const name = (out && ITEMS[out.itemId]?.name) ?? jobName(job);
    if (job.until !== undefined) return `${name}: ${n(job.made * per)} made, toward holding ${n(job.until)}`;
    return `${name}: ${n(job.made * per)} of ${n(job.qty * per)} made`;
  }
  return `${jobName(job)}: ${jobProgress(job)}`;
}

/** The one line, said for each way the queue can stand. */
function firstLine(q: AwayQueue): string {
  const focus = q.jobs[q.focus]?.job;
  switch (q.state) {
    case 'finished': {
      const names = q.jobs.slice(0, 2).map((j) => howFar(j.job));
      return `Your queue finished. ${names.join('. ')}${q.jobs.length > 2 ? `, and ${q.jobs.length - 2} more` : ''}.`;
    }
    case 'short': {
      const lack = q.missing.map((m) => `${n(m.qty)} more ${ITEMS[m.itemId]?.name ?? m.itemId}`).join(' and ');
      return `${focus ? howFar(focus) : 'Your queue stopped'}. The rest need ${lack}.`;
    }
    case 'waiting':
      return `${focus ? howFar(focus) : 'Your queue'}. It is waiting: ${focus?.waiting ?? 'nothing in it can start yet'}.`;
    case 'running':
      return `Still under way. ${focus ? howFar(focus) : ''}${q.etaSec ? `, about ${duration(q.etaSec)} left` : ''}.`;
    case 'paused':
      return `Your queue stayed paused while you were away. ${q.jobs.length} ${q.jobs.length === 1 ? 'job waits' : 'jobs wait'}, ${focus ? jobName(focus) : 'the first'} first.`;
  }
}

/** The line and its one action, at the top of the away report. Nothing when there was no queue. */
export function AwayHeadline({ o, onDone }: { o: OfflineSummary; onDone: () => void }) {
  const game = useGame();
  const go = useGo();
  const q = o.queue;
  if (!q) return null;
  const focus = q.jobs[q.focus]?.job;
  const action = (() => {
    switch (q.state) {
      case 'finished':
        return { label: 'Queue more', run: () => openQueueDrawer() };
      case 'short': {
        const lack = q.missing[0];
        const src = lack ? usableSources(game.state, lack.itemId).find((x) => x.ok && x.page) : undefined;
        const def = focus?.kind === 'craft' ? SKILL_ACTIONS[focus.actionId] : undefined;
        if (!lack || !src || !def) return { label: 'Open the queue', run: () => openQueueDrawer() };
        const out = def.outputs[0];
        const target = focus?.kind === 'craft' ? (focus.until ?? focus.qty * (out?.qty ?? 1)) : 0;
        return {
          label: `Find ${ITEMS[lack.itemId]?.name ?? 'it'}`,
          run: () => {
            // Off to where it comes from, with the way back to the queue (ui/ReturnBar.tsx).
            setReturnTrip({
              label: `${ITEMS[out?.itemId ?? '']?.name ?? def.name} ×${n(target)}`,
              page: `skill:${def.skill}`,
              focus: 'queue-adder',
              itemId: lack.itemId,
              need: haveForCost(game.state, lack.itemId) + lack.qty,
              queue: true,
            });
            go(src.to ?? src.page!, src.focus);
          },
        };
      }
      case 'waiting':
        return { label: 'Open the queue', run: () => openQueueDrawer() };
      case 'running':
        return { label: 'Carry on', run: () => {} };
      case 'paused':
        return { label: 'Resume the queue', run: () => game.runQueue() };
    }
  })();
  return (
    <div className="away-headline" role="status">
      <p className="away-first">{firstLine(q)}</p>
      <button
        className="primary"
        onClick={() => {
          onDone();
          action.run();
        }}
      >
        {action.label}
      </button>
    </div>
  );
}

// ── The quiet absence ───────────────────────────────────────────────────────────────────────────

/**
 * The quiet line: how long you were away, how much of it counted when heaven stopped counting (the
 * report says the same), what you mostly did, and what came of it.
 */
export function awayNoteText(
  o: Pick<OfflineSummary, 'seconds' | 'simulatedSeconds' | 'stagesGained' | 'spiritStones'> & { work: { label: string; sec: number }[] },
): string {
  const doing = o.work.filter((w) => w.sec > 60).sort((a, b) => b.sec - a.sec)[0]?.label?.toLowerCase();
  const facts = [
    o.stagesGained > 0 ? `${o.stagesGained} ${o.stagesGained === 1 ? 'step' : 'steps'} forward` : null,
    o.spiritStones > 0 ? `+${fmt(o.spiritStones)} spirit stones` : null,
  ].filter(Boolean);
  const counted = o.simulatedSeconds < o.seconds ? ` (${duration(o.simulatedSeconds)} counted)` : '';
  return `Back after ${duration(o.seconds)}${counted}${doing ? ` of ${doing}` : ''}${facts.length ? `: ${facts.join(', ')}` : ''}.`;
}

/** A quiet absence, said in one line over the page: how long, what you did, and the report if wanted. */
export function AwayNote({ inline = false }: { inline?: boolean }) {
  const game = useGame();
  const o = game.offlineSummary;
  const wanted = useAwayOpened();
  if (!o?.quiet || wanted) return null;
  return (
    // Inline, it is a line of the Overview's Now. Elsewhere a slim strip above the page, not a framed
    // panel: as a panel it took a sixth of a phone's screen on every page until put away (2026-11-25).
    <div className={inline ? 'away-note inline overview-row' : 'away-note away-strip'} role="status">
      <span className="text-sm away-note-text">{awayNoteText(o)}</span>
      <span className="row" style={{ gap: 6 }}>
        <button className="small" onClick={() => setAwayOpened(true)}>
          What happened
        </button>
        <button
          className="small"
          aria-label="Put this away"
          onClick={() => {
            setAwayOpened(false);
            game.dismissOfflineSummary();
          }}
        >
          <CloseMark />
        </button>
      </span>
    </div>
  );
}

