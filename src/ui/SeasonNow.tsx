import type { SkillActionDef } from '../data/types';
import { SEASONS } from '../data/time';
import { cultivationSkyNow, fieldsSkyNow, gatherSkyAhead, gatherSkyNow, type SkyNow } from '../engine/systems/seasonNow';
import { duration } from './format';
import { useGame } from './useGame';

// The one sky modifier on an action, and when it ends (the Foundations audit, 8 Dec 2026): a
// gathering card, the cultivation seat and the fields each say what the season, hour, era or weather
// does to them now. The full calendar stays on the Almanac. Times are real time; world days are
// named beside them so the fast world clock and your own are not mixed up.

const signed = (n: number) => `${n > 0 ? '+' : ''}${n}%`;

/** "until summer in 2h 10m (32 world days)". */
export function skyEnds(sky: SkyNow): string {
  const days = sky.worldDays ? ` (${sky.worldDays} world ${sky.worldDays === 1 ? 'day' : 'days'})` : '';
  if (sky.endsAt === 'a change of weather') return `for about ${duration(sky.endsInSec)} more`;
  return `until ${sky.endsAt} in ${duration(sky.endsInSec)}${days}`;
}

/** On a gathering card: "Spring: +20% chance to double, until summer in 2h 10m (32 world days)". */
export function ActionSkyLine({ action }: { action: SkillActionDef }) {
  const game = useGame();
  const s = game.state;
  const sky = gatherSkyNow(s, action);
  if (sky) {
    return (
      <div className={`text-xs ${sky.pct > 0 ? 'jade' : 'warning-text'}`}>
        {sky.label}: {signed(sky.pct)} chance to double, {skyEnds(sky)}
      </div>
    );
  }
  const ahead = gatherSkyAhead(s, action);
  if (!ahead) return null;
  return (
    <div className="faint text-xs">
      Best in {SEASONS[ahead.season].name.toLowerCase()}: +{ahead.pct}% chance to double, from {duration(ahead.startsInSec)}
    </div>
  );
}

/** Under the seat: "Yin qi at night: +15% cultivation, until dawn in 1m 40s". */
export function CultivationSkyLine() {
  const game = useGame();
  const sky = cultivationSkyNow(game.state);
  if (!sky) return null;
  return (
    <div className={`text-xs ${sky.pct > 0 ? 'jade' : 'warning-text'}`}>
      {sky.label}: {signed(sky.pct)} cultivation, {skyEnds(sky)}
    </div>
  );
}

/** Beside the fields' weather line: how long winter or the rain lasts. */
export function FieldsSkyEnds() {
  const game = useGame();
  const sky = fieldsSkyNow(game.state);
  if (!sky) return null;
  return <div className="muted text-xs">{sky.pct < 0 ? `Stands still ${skyEnds(sky)}.` : `Growing faster ${skyEnds(sky)}.`}</div>;
}
