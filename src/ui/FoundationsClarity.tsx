import { ITEMS } from '../data/items';
import { DAY_REAL_SEC } from '../data/time';
import type { SkillActionDef } from '../data/types';
import { guLarder, orderQuote, readingOnBreakthrough, readingOnCraft } from '../engine/systems/foundationsClarity';
import { isUnlocked } from '../engine/systems/tutorial';
import { duration, fmtInt } from './format';
import { ItemName } from './ItemTip';
import { useGame } from './useGame';

// The Foundations audit, 8 Dec 2026: the Gu's food in real time with ordinary and protected Gu set
// apart, today's reading said where it acts, and a standing order's terms in plain numbers. The
// figures are worked out in engine/systems/foundationsClarity.ts.

const sign = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;

/** The Gu page: how long the shared food feeds them, who eats from it, and who cannot starve. */
export function GuLarderPanel() {
  const s = useGame().state;
  const larder = guLarder(s);
  if (!larder.lines.length && !larder.protectedGu.length) return null;
  const protectedBy = new Map<string, string[]>();
  for (const { name, why } of larder.protectedGu) {
    const names = protectedBy.get(why) ?? [];
    names.push(name);
    protectedBy.set(why, names);
  }
  return (
    <section className="panel col stack-1 mb-4" aria-label="Your Gu's food">
      <h2 className="h3">Food left</h2>
      {larder.lines.map((l) => (
        <div key={l.itemId} className="col" style={{ gap: 2 }}>
          <span className="text-sm">
            {ITEMS[l.itemId]?.icon} <ItemName id={l.itemId} />:{' '}
            <span className={l.days < 1 ? 'danger-text' : l.days < 15 ? 'warning-text' : ''}>
              {l.days < 1 ? 'none left for tomorrow' : `${duration(l.realSec)} left`}
            </span>{' '}
            <span className="muted">
              ({fmtInt(l.have)} held, {fmtInt(l.perDay)} eaten every {duration(DAY_REAL_SEC)} by {l.eaters.join(', ')})
            </span>
          </span>
          {l.without && (
            <span className="faint text-xs">
              Carry fewer: without the {l.without.name}, it would last {duration(l.without.realSec)}.
            </span>
          )}
        </div>
      ))}
      {larder.ordinary.length > 0 && (
        <span className="text-sm">
          <span className="muted">Ordinary: </span>
          {larder.ordinary.join(', ')}. <span className="muted">Unfed, they sleep, and die after {duration(larder.starveSec)}.</span>
        </span>
      )}
      {larder.protectedGu.length > 0 && (
        <details className="text-sm">
          <summary>Protected Gu ({larder.protectedGu.length})</summary>
          {Array.from(protectedBy, ([why, names]) => (
            <p key={why}><strong>{names.join(', ')}</strong> <span className="muted">({why})</span></p>
          ))}
        </details>
      )}
    </section>
  );
}

function RecastNote({ threads }: { threads: number | null }) {
  const s = useGame().state;
  if (threads === null || !isUnlocked(s, 'skill:divination')) return null;
  return <> It holds until the day turns, or Divination can cast the stalks again for {fmtInt(threads)} Fate Threads, for better or worse.</>;
}

/** The breakthrough panel: today's reading, in this breakthrough's own chance. */
export function ReadingOnBreakthroughLine() {
  const game = useGame();
  const r = readingOnBreakthrough(game, Date.now());
  if (!r) return null;
  return (
    <div className="muted text-xs">
      {r.fortunePct !== 0 && (
        <>
          Today’s reading ({sign(r.fortune)} luck): <span className={r.fortunePct < 0 ? 'warning-text' : ''}>{sign(r.fortunePct)}% to this breakthrough</span>.
          <RecastNote threads={r.recastThreads} />
        </>
      )}
      {r.buff && (
        <>
          {r.fortunePct !== 0 ? ' ' : ''}
          {r.buff.name}: {sign(r.buff.pct)}% to this breakthrough for {duration(r.buff.leftSec)} more.
        </>
      )}
    </div>
  );
}

/** A graded craft's preview: what today's fortune does to where its quality likely lands. */
export function ReadingOnCraftLine({ def, gradeNames }: { def: SkillActionDef; gradeNames: string[] }) {
  const game = useGame();
  const r = readingOnCraft(game, def, Date.now());
  if (!r) return null;
  const moved = r.likelyTier !== r.likelyTierWithout && gradeNames[r.likelyTier];
  return (
    <div className="faint text-xs">
      Today’s reading ({sign(r.fortune)} luck): <span className={r.qualityShift < 0 ? 'warning-text' : ''}>{sign(r.qualityShift)} to this craft’s likely quality</span>
      {moved ? `, so it likely comes out ${gradeNames[r.likelyTier]} rather than ${gradeNames[r.likelyTierWithout] ?? 'lower'}` : ''}.
      <RecastNote threads={r.recastThreads} />
    </div>
  );
}

/** A standing order's terms: what comes, how often, and what each one costs. */
export function OrderQuoteLine({ itemId }: { itemId: string }) {
  const q = orderQuote(itemId);
  if (!q) return null;
  return (
    <span className="faint text-xs">
      Brings {fmtInt(q.perDelivery)} {q.name} every {duration(q.everySec)} ({fmtInt(q.perHour)} an hour). {fmtInt(q.monthFee)} spirit stones each month, a month being{' '}
      {duration(q.monthSec)}: {fmtInt(q.eachPrice)} stones for each one brought.
    </span>
  );
}
