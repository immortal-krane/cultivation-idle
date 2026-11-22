import type { RoadOutlook } from '../engine/systems/roadOutlook';
import { about } from './format';

/**
 * One line for a road (the roadmap's stage 52): what you are training, when the next result comes,
 * and what will stop you first, said the same way on the Cultivation, Body Road and Soul pages.
 */
export function RoadLine({ outlook }: { outlook: RoadOutlook | null }) {
  if (!outlook) return null;
  const { training, next, stop } = outlook;
  const when = next.sec === null ? 'not known yet' : next.sec <= 0 ? 'now' : `in ${about(next.sec)}`;
  return (
    <div className="road-line text-sm" role="note" aria-label="Where this road stands">
      <span>
        <span className="muted">Training:</span> {training}
      </span>
      <span>
        <span className="muted">Next:</span> {next.what} {when}
      </span>
      <span className={stop ? 'warning-text' : 'jade'}>{stop ? `Stops first: ${stop}.` : 'Nothing runs out before then.'}</span>
    </div>
  );
}
