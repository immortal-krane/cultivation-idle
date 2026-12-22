// Your universe on both sides of rebirth (the Foundations audit, 8 Dec 2026). The words come from
// engine/systems/foundationsUniverse.ts.
import { epochsNow } from '../engine/systems/foundationsUniverse';
import { duration } from './format';
import { useGame } from './useGame';

/**
 * Each universe's epoch now, the time left in it, and what the next life keeps and asks again.
 * Shown on the Universe page and beside the rebirth ledger; nothing before a universe is in reach.
 */
export function EpochAcrossLives({ wide = false, asPanel = false }: { wide?: boolean; asPanel?: boolean }) {
  const s = useGame().state;
  const all = epochsNow(s);
  if (!all.length) return null;
  // On the Universe page it is its own panel, drawn only when there is something in it.
  if (asPanel)
    return (
      <section className="panel col mb-4" style={{ gap: 6 }}>
        <h2 className="h3" style={{ margin: 0 }}>Now, and in your next life</h2>
        <EpochAcrossLives />
      </section>
    );
  return (
    <div className="col" style={{ gap: 8, ...(wide ? { gridColumn: '1 / -1' } : {}) }} aria-label="Your universe, now and next life" role="group">
      {all.map((e) => (
        <div key={e.which} className="col" style={{ gap: 2 }}>
          <strong className="text-sm">
            {e.universe}: {e.title}
          </strong>
          <span className="text-sm">
            {e.secondsLeft !== null ? `${duration(e.secondsLeft)} left at its own pace. ` : ''}
            {e.now}
          </span>
          {e.nextLife.length > 0 && (
            <ul className="muted text-sm" style={{ margin: 0, paddingLeft: 18 }}>
              {e.nextLife.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
