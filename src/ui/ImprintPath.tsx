import { PERK_BY_ID } from '../data/legacy';
import { nextRankPreview, pathCost } from '../engine/systems/imprintPath';
import { about, describeModifier, fmt } from './format';
import { useGame } from './useGame';

/**
 * The imprint tree in the player's own numbers (the Foundations audit, 8 Dec 2026): what the next rank
 * of a node changes for you, and what it costs to reach a node from where you stand.
 */

/** "Rank 1: +5% Cultivation speed (+40% → +45%) · Core Formation about 12 min sooner at today's pace." */
export function NextRankChange({ perk }: { perk: string }) {
  const s = useGame().state;
  const preview = nextRankPreview(s, perk);
  if (!preview) return null;
  const round = (n: number) => Math.round(n * 10) / 10;
  return (
    <div className="col text-sm" style={{ gap: 2 }} data-testid="imprint-next-rank">
      {preview.changes.map((c) => (
        <span key={c.key}>
          Rank {preview.rank}: {describeModifier(c.key, round(c.next - c.now))}{' '}
          <span className="muted">
            (yours goes from {round(c.now)} to {round(c.next)})
          </span>
        </span>
      ))}
      {preview.sooner && (
        <span className="muted text-xs">
          {preview.sooner.realm} comes {about(preview.sooner.seconds)} sooner, counting only meditation at today's pace.
        </span>
      )}
    </div>
  );
}

/** "To reach it: 3 nodes, 48 imprints; you hold 30." */
export function PathToNode({ perk }: { perk: string }) {
  const s = useGame().state;
  const path = pathCost(s, perk);
  if (!path || path.nodes < 2) return null;
  return (
    <span className="text-sm" data-testid="imprint-path-cost">
      To reach {PERK_BY_ID[perk].name}: {path.nodes} nodes, {fmt(path.imprints)} imprints; you hold {fmt(path.held)}
      {path.short > 0 ? <span className="warning-text">, {fmt(path.short)} short</span> : null}.
    </span>
  );
}
