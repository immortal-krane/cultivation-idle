import { queueShortOf, queueUses, readQueue, safeToRemove, type QueueReading } from '../engine/systems/queueProjection';
import { fmt } from './format';
import { useGame } from './useGame';

/**
 * What the queue counts on of this stack (stage 67): how many it will use, and how many can go without
 * holding a craft up, reserves kept. A craft already short is said apart, since nothing done here makes
 * it so. Nothing at all for a stack the queue does not touch.
 */
export function QueueHoldLine({ itemId, reading }: { itemId: string; reading?: QueueReading }) {
  const s = useGame().state;
  const r = reading ?? readQueue(s);
  const uses = queueUses(s, itemId, r);
  const short = queueShortOf(s, itemId, r);
  if (uses <= 0 && !short) return null;
  const held = Math.floor(s.bank[itemId] ?? 0);
  const spare = safeToRemove(s, itemId, r);
  return (
    <span className="col text-xs" style={{ gap: 0 }}>
      {uses > 0 && (
        <span className={spare < held ? 'warning-text' : 'muted'}>
          Your queue will use {fmt(uses)} of these. {spare > 0 ? `${fmt(spare)} ${spare === 1 ? 'is' : 'are'} safe to sell or give.` : 'None are spare: sell or give one and a craft waits.'}
        </span>
      )}
      {short && <span className="faint">A queued craft is already short of this, whatever you do here.</span>}
    </span>
  );
}
