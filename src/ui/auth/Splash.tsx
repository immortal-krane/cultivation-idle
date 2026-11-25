import { useEffect, useState } from 'react';
import { BrandRoundel } from '../art/Art';
import { Bar } from '../components';

/**
 * The screen between deciding to play and playing.
 *
 * DESIGN.md says motion reports an event and never announces itself. This is the one deliberate
 * exception, and it is allowed because it *is* the event: the game is loading a save, catching up
 * on time you were away, and reaching the network. Something has to hold the frame while that
 * happens, and a still frame reads as a hang.
 *
 * Everything here collapses to a plain fade under `prefers-reduced-motion`.
 */

/** Lines that read as the game rather than as a progress bar. */
const LINES = [
  'Settling the breath…',
  'Circulating qi through the meridians…',
  'The mountain is where you left it…',
  'Consulting the heavens…',
  'Reading the flow of the world…',
];

/** `progress`: time away being caught up, 0 to 1, shown under the line as a thin bar and a number. */
export function SessionSplash({ text, progress }: { text: string; progress?: number }) {
  // The caller's line first, then drift through the others if it takes a while. A splash that
  // never changes looks stuck; one that changes says it is still working. The line is derived from
  // a tick rather than set in an effect, so there is no cascading render.
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 2200);
    return () => clearInterval(timer);
  }, []);

  const line = tick === 0 ? text : LINES[tick % LINES.length];

  return (
    <div className="auth">
      <div className="splash" role="status" aria-live="polite">
        <div className="splash-seal">
          <BrandRoundel size={104} label="Ascendant Dao" />
          <span className="splash-ring" aria-hidden="true" />
        </div>
        <p className="splash-text">{line}</p>
        {progress !== undefined && (
          <div className="splash-progress">
            <Bar value={progress} max={1} ariaLabel="Catching up on your time away" />
            <span className="faint text-xs">{Math.floor(progress * 100 + 1e-7)}%</span>
          </div>
        )}
      </div>
    </div>
  );
}
