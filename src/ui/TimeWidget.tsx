import { seasonDaysLeft, weatherNow } from '../engine/systems/weather';
import { SEASON_COST_WORDS } from '../data/weather';
import { TideMark } from './HeavensWill';
import { SEASONS } from '../data/time';
import { festivalNow } from '../engine/systems/festivals';
import { calendar } from '../engine/systems/time';
import { SHICHEN_HAN } from './han';
import { useGame } from './useGame';

export function TimeWidget() {
  const game = useGame();
  const cal = calendar(game.state);
  const fest = festivalNow(Date.now());
  const time = `${String(cal.hour).padStart(2, '0')}:${String(cal.minute).padStart(2, '0')}`;
  // One weather at a time, where you stand, and the days left in the season (roadmap stage 57).
  const weather = weatherNow(game.state);
  const left = seasonDaysLeft(game.state.time.worldSec);
  return (
    <div
      className="time-widget"
      title={`Year ${cal.year}, ${cal.monthName}, Day ${cal.day}. Hour of ${cal.shichen}. ${SEASONS[cal.season].name}: ${left === 1 ? 'its last day' : `${left} days left`}. ${SEASON_COST_WORDS[cal.season] ?? ''}`}
    >
      <span>{cal.isDay ? '☀️' : '🌙'}</span>
      <span className="muted">
        Y{cal.year} · {SEASONS[cal.season].icon} {cal.monthName} {cal.day}
      </span>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{time}</span>
      <span role="img" aria-label={`${weather.label}. ${weather.effect.words}`} title={`${weather.label}. ${weather.effect.words}`}>
        {weather.effect.icon}
      </span>
      {/* A festival on the real calendar (systems/festivals.ts): its icon, its name in the tooltip. */}
      {fest && (
        <span role="img" aria-label={`The ${fest.def.name} is on`} title={`The ${fest.def.name} is on (real date): Combat, World Events, Festivals.`}>
          {fest.def.icon}
        </span>
      )}
      {/* Heaven's Will: a tide running (systems/heavensWill.ts). */}
      <TideMark />
      {/* The double-hour, brushed: 子时, the hour of the Rat. Its English is in the tooltip. */}
      <span className="han" aria-hidden="true">
        {SHICHEN_HAN[Math.floor(((cal.hour + 1) % 24) / 2)]}
      </span>
    </div>
  );
}
