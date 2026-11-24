import { ITEMS } from '../data/items';
import { haveForCost } from '../engine/systems/inventory';
import { openQueueDrawer } from './queueDrawer';
import { useGo } from './go';
import { armRestore, setReturnTrip, useReturnTrip } from './returnTrip';
import { useGame } from './useGame';

/**
 * The way back to a plan after going for what it was missing (ui/returnTrip.ts), at the top of every
 * page until you go back or put it away. It counts what you hold of the item as you gather it.
 */
export function ReturnBar() {
  const game = useGame();
  const go = useGo();
  const trip = useReturnTrip();
  if (!trip) return null;
  // Any grade of a pill counts, as the plan you left counted it (batchPlan.ts).
  const have = haveForCost(game.state, trip.itemId);
  const name = ITEMS[trip.itemId]?.name ?? trip.itemId;
  const enough = have >= trip.need;
  const back = () => {
    armRestore(trip.restore);
    setReturnTrip(null);
    if (trip.page) go(trip.page, trip.focus);
    if (trip.queue) openQueueDrawer();
  };
  return (
    <div className="return-bar panel row wrap" role="region" aria-label="Back to your plan">
      <span className="text-sm">
        {trip.queue ? 'Back to the queue' : 'Back to your plan'}: {trip.label}
        <span className={enough ? 'jade' : 'faint'} role="status">
          {' · '}
          {enough ? `you hold enough ${name} (${have.toLocaleString()})` : `${name} ${have.toLocaleString()} / ${trip.need.toLocaleString()}`}
        </span>
      </span>
      <span className="row" style={{ gap: 6 }}>
        <button className={enough ? 'small primary' : 'small'} onClick={back}>
          Back
        </button>
        <button className="small" aria-label="Put the way back away" onClick={() => setReturnTrip(null)}>
          ✕
        </button>
      </span>
    </div>
  );
}
