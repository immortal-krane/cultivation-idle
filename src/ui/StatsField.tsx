import { updateSettings, useSettings } from '../platform/settings';
import { isTurnOf, noticesUp } from './noticeTurn';
import { useGame } from './useGame';

/**
 * The one-time question, on the cultivation page, until it is answered. The privacy policy promised
 * that anything like analytics would be asked for first and stay off until the answer was yes.
 */
export function StatsAsk() {
  const settings = useSettings();
  const game = useGame();
  if (import.meta.env.MODE === 'itch' || settings.statsAsked) return null;
  // Asked once what came with the day has been read (ui/noticeTurn.ts).
  if (!isTurnOf('statistics', noticesUp(game))) return null;
  return (
    <section className="panel col" aria-label="Anonymous play statistics">
      <strong>Help make the game better?</strong>
      <span className="muted text-sm">
        Once a day the game can send your realm, which life this is and hours played, so the developer can see where
        players get stuck. Nothing that identifies you or this device goes with it. You can change your mind in Settings.
      </span>
      <div className="row wrap">
        <button className="primary small" onClick={() => updateSettings({ shareStats: true, statsAsked: true })}>
          Yes, share
        </button>
        <button className="small" onClick={() => updateSettings({ shareStats: false, statsAsked: true })}>
          No thanks
        </button>
      </div>
    </section>
  );
}

/** The switch for anonymous play statistics (platform/playStats.ts). Web only; itch sends nothing. */
export function StatsField() {
  const settings = useSettings();
  if (import.meta.env.MODE === 'itch') return null;
  return (
    <label className="setting-row">
      <span>
        Share anonymous play statistics
        <div className="faint text-xs">
          Once a day: your realm, which life this is and hours played, so the developer can see where players stop.
          Nothing that identifies you or this device goes with it.
        </div>
      </span>
      <input type="checkbox" checked={settings.shareStats} onChange={(e) => updateSettings({ shareStats: e.target.checked, statsAsked: true })} />
    </label>
  );
}
