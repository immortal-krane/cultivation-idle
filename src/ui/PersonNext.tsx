import { Fragment } from 'react';
import { DAY_REAL_SEC } from '../data/time';
import { personNext } from '../engine/systems/personNext';
import { duration } from './format';
import { useGame } from './useGame';

/**
 * Where you stand with one person, what they are waiting on, and what opens next (the Foundations
 * audit, 8 Dec 2026). `compact` is the card's one line: what waits, else what is next.
 */
export function PersonNext({ id, compact = false }: { id: string; compact?: boolean }) {
  const s = useGame().state;
  const view = personNext(s, id);
  if (!view) return null;
  const next = view.next ? `${view.next.text}${view.next.days ? ` (about ${duration(view.next.days * DAY_REAL_SEC)} of play)` : ''}` : null;
  if (compact) {
    const line = view.waiting[0] ?? next;
    return line ? <div className={`${view.waiting.length ? 'warning-text' : 'muted'} text-xs`}>{line}</div> : null;
  }
  return (
    <div className="kv text-sm">
      <span>Now</span>
      <span>{view.standing}</span>
      {view.waiting.map((w, i) => (
        <Fragment key={i}>
          <span>Waiting</span>
          <span className="warning-text">{w}</span>
        </Fragment>
      ))}
      <span>Next</span>
      <span className={next ? undefined : 'muted'}>{next ? next.replace(/^Next: /, '') : 'Nothing more opens between you.'}</span>
    </div>
  );
}
