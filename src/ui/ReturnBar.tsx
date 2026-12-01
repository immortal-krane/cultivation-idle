import { ITEMS } from '../data/items';
import { haveForCost } from '../engine/systems/inventory';
import { openQueueDrawer } from './queueDrawer';
import { useGo } from './go';
import { useLayoutEffect } from 'react';
import { armRestore, noteTripOwner, setReturnTrip, tripOwnerKey, useReturnTrip } from './returnTrip';
import { useGame } from './useGame';
import { CloseMark } from './CloseMark';

/**
 * The way back to a plan after going for what it was missing (ui/returnTrip.ts), at the top of every
 * page until you go back or put it away. It counts what you hold of the item as you gather it.
 */
export function ReturnBar() {
  const game = useGame();
  const go = useGo();
  const trip = useReturnTrip();
  // A different cultivator (another slot, or this one reborn) puts away the last one's way back.
  const ownerKey = tripOwnerKey(game.storageKey, game.state);
  useLayoutEffect(() => noteTripOwner(ownerKey), [ownerKey]);
  if (!trip) return null;
  // Any grade of a pill counts, as the plan you left counted it (batchPlan.ts).
  const have = haveForCost(game.state, trip.itemId);
  const name = ITEMS[trip.itemId]?.name ?? trip.itemId;
  const enough = have >= trip.need;
  const keep = trip.restore?.keep ?? 0;
  const back = () => {
    armRestore(trip.restore);
    setReturnTrip(null);
    if (trip.page) go(trip.page, trip.focus);
    if (trip.queue) openQueueDrawer();
  };
  return (
    <div className="return-bar panel row wrap" role="region" aria-label="Back to your plan">
      {/* What you went for, counted as the plan counts it (BatchPlan.tsx): what you hold, of what the
          plan wants, and the reserve kept back. */}
      <span className="text-sm">
        <span className={enough ? 'jade' : undefined} role="status">
          {enough
            ? `You hold enough ${name} (${have.toLocaleString()}).`
            : `${name}: you hold ${have.toLocaleString()} of ${trip.need.toLocaleString()}${keep > 0 ? `, keeping ${keep.toLocaleString()}` : ''}.`}
        </span>
      </span>
      <span className="row" style={{ gap: 6 }}>
        {/* Named for the plan it goes back to (the interface review, 2026-11-24): "Back to Minor Healing Pill ×20". */}
        <button className={enough ? 'small primary' : 'small'} onClick={back}>
          Back to {trip.queue && !trip.page ? 'the queue' : trip.label}
        </button>
        <button className="small" aria-label="Put the way back away" onClick={() => setReturnTrip(null)}>
          <CloseMark />
        </button>
      </span>
    </div>
  );
}
