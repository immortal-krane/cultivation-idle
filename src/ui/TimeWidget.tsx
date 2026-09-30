import { SEASONS } from '../data/time';
import { calendar } from '../engine/systems/time';
import { SHICHEN_HAN } from './han';
import { useGame } from './useGame';

export function TimeWidget() {
  const game = useGame();
  const cal = calendar(game.state);
  const time = `${String(cal.hour).padStart(2, '0')}:${String(cal.minute).padStart(2, '0')}`;
  return (
    <div className="time-widget" title={`Year ${cal.year}, ${cal.monthName}, Day ${cal.day}. Hour of ${cal.shichen}`}>
      <span>{cal.isDay ? '☀️' : '🌙'}</span>
      <span className="muted">
        Y{cal.year} · {SEASONS[cal.season].icon} {cal.monthName} {cal.day}
      </span>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{time}</span>
      {/* The double-hour, brushed: 子时, the hour of the Rat. Its English is in the tooltip. */}
      <span className="han" aria-hidden="true">
        {SHICHEN_HAN[Math.floor(((cal.hour + 1) % 24) / 2)]}
      </span>
    </div>
  );
}
