// Whose a clan asset is, what the next sect rank opens, and what leaving costs
// (the Foundations audit, 8 Dec 2026). The words come from systems/foundationsClanSect.ts.

import { holdingTag, leavingCosts, nextRankOpens, nextRankTakes, sectStandingTag, type ClanAsset } from '../engine/systems/foundationsClanSect';
import { useGame } from './useGame';

/** One short line on a clan asset: whose it is, and what this life's end does to it. */
export function HoldingTagLine({ asset }: { asset: ClanAsset }) {
  const tag = holdingTag(asset);
  return (
    <span className="faint text-xs" style={{ display: 'block' }}>
      <strong>{tag.label}</strong>: {tag.line}
    </span>
  );
}

/** Beside a promotion: what the next rank opens, and what it still takes. */
export function NextRankPreview() {
  const s = useGame().state;
  const opens = nextRankOpens(s);
  const takes = nextRankTakes(s);
  if (!opens || !takes) return null;
  return (
    <div className="col stack-1">
      {opens.length > 0 && <span className="muted text-sm">It opens: {opens.join('; ')}.</span>}
      <span className="faint text-xs">{takes}</span>
    </div>
  );
}

/** Above the leave button: whose your standing is, and the price of going. */
export function LeavingPrice() {
  const s = useGame().state;
  const tag = sectStandingTag(s);
  const costs = leavingCosts(s);
  if (!tag || !costs.length) return null;
  return (
    <div className="col stack-1">
      <span className="faint text-xs">
        <strong>{tag.label}</strong>: {tag.line}
      </span>
      <span className="warning-text text-sm">Leaving costs {costs.join('; ')}.</span>
    </div>
  );
}
