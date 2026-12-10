import { duration } from '../format';
import { nextFightLine, nextFightPreview } from '../../engine/systems/daoFightPreview';
import { useGame } from '../useGame';

/**
 * The Foundations audit, 8 Dec 2026: what your domain and combat abilities will do in the next fight,
 * with slots used, each cooldown and the domain's Dao always in sight (never inside a fold).
 */
export function DaoFightPreview({ slots = true }: { slots?: boolean }) {
  const p = nextFightPreview(useGame().state);
  if (!p.domain && !p.slotsTotal) return null;
  return (
    <div className="col text-sm" style={{ gap: 2 }}>
      <span className="jade">{nextFightLine(p)}</span>
      {slots && p.slotsTotal > 0 && (
        <span className="muted">
          Combat slots: {p.slotsUsed} / {p.slotsTotal} used
          {p.abilities.some((a) => a.cooldownSec) &&
            `. Cooldowns: ${p.abilities
              .filter((a) => a.cooldownSec)
              .map((a) => `${a.name} ${duration(a.cooldownSec ?? 0)}`)
              .join(', ')}`}
        </span>
      )}
      {p.domain && (
        <span className="faint">
          Domain shaped by the {p.domain.daoName}
          {p.domain.chosen ? ' (your choice)' : ' (your best Dao)'}.
        </span>
      )}
    </div>
  );
}
