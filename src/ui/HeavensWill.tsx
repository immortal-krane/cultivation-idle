import { useEffect } from 'react';
import { TIDE_QUIET_LINE, TIDE_TIERS, TIDE_TURN_LINE, HEAVENS_CALENDAR_LEVEL, type Tide } from '../data/heavensWill';
import { VALENCE } from '../data/palette';
import { describeTide, tideDaysLeft, tideRead, tideTouches, unseenTides } from '../engine/systems/heavensWill';
import { useGame } from './useGame';

// Heaven's Will (systems/heavensWill.ts), as the player meets it: a line in the Almanac, a mark by the
// clock, and on the map a slow wash of each tide's colour with a seal stamped when one begins.

/** A tide's colour: jade toward, red against (palette.ts). */
function tideColour(t: Tide): string {
  return t.favour ? VALENCE.good : VALENCE.hostile;
}

/** The tides in force, for the Almanac, under the era. */
export function HeavenLine() {
  const s = useGame().state;
  const tides = s.heaven?.tides ?? [];
  const now = Date.now();
  if (!tides.length) {
    return <span className="faint text-xs">☯ {TIDE_QUIET_LINE}</span>;
  }
  const anyUnread = tides.some((t) => !tideRead(s, t));
  return (
    <div className="col" style={{ gap: 2 }} data-focus="heavens-will">
      {tides.map((t) => (
        <span key={t.key} className="text-sm">
          <span style={{ color: tideColour(t) }}>☯</span> {describeTide(t)}
          {tideTouches(s, t) && <strong> This touches you.</strong>}
          {tideRead(s, t) && (
            <span className="faint">
              {' '}
              {t.will ? 'Heaven’s will' : 'Only chance'}, {tideDaysLeft(t, now)} day{tideDaysLeft(t, now) === 1 ? '' : 's'} left.
            </span>
          )}
        </span>
      ))}
      <span className="faint text-xs">
        Heaven’s tides follow the real calendar and are the same for every cultivator.
        {anyUnread && ` Heaven’s Calendar (Divination ${HEAVENS_CALENDAR_LEVEL}) tells whether a tide is heaven’s will or chance, and when it ends.`}
      </span>
    </div>
  );
}

/** A small mark by the clock while a tide runs; its words in the tooltip. */
export function TideMark() {
  const s = useGame().state;
  const tides = s.heaven?.tides ?? [];
  if (!tides.length) return null;
  const words = tides.map(describeTide).join(' ');
  return (
    <span role="img" aria-label={words} title={`${words} (Almanac)`} style={{ color: tideColour(tides[0]) }}>
      ☯
    </span>
  );
}

/** On the map: each tide's colour drifting over the land, and the seal when one has just begun. */
export function TideWash() {
  const game = useGame();
  const s = game.state;
  const tides = s.heaven?.tides ?? [];
  const fresh = unseenTides(s);
  const stamping = fresh.length > 0;
  useEffect(() => {
    if (!stamping) return;
    const t = window.setTimeout(() => game.seeTides(), 6000);
    return () => window.clearTimeout(t);
  }, [stamping, game]);
  return (
    <>
      {tides.map((t) => (
        <div key={t.key} className={`map-tide lane-${t.lane}`} aria-hidden="true" style={{ ['--tide' as string]: tideColour(t) }} />
      ))}
      {stamping && (
        <button type="button" className="tide-stamp" onClick={() => game.seeTides()} title="Dismiss">
          <span className="tide-seal han" aria-hidden="true" style={{ ['--tide' as string]: tideColour(fresh[0]) }}>
            天變
          </span>
          <span className="col" style={{ gap: 2 }} aria-live="polite">
            <strong>{TIDE_TURN_LINE}</strong>
            {fresh.map((t) => (
              <span key={t.key} className="text-sm">
                {TIDE_TIERS[t.tier].han} {describeTide(t)}
              </span>
            ))}
          </span>
        </button>
      )}
    </>
  );
}
