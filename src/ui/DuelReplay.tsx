import { useEffect, useRef, useState } from 'react';
import { DUEL_CONCEDE_AT, DUEL_FORM_SWING, DUEL_MAX_SEC, type DuelBlow } from '../engine/systems/rivals';
import { DUEL_PLAYBACKS, updateSettings, useSettings, type DuelPlayback } from '../platform/settings';
import { Bar, Modal } from './components';
import { fmt } from './format';
import { DUEL_SPEED } from './duelSpeed';

/**
 * A Martial Stage duel played back from its own record (roadmap stage 43, release 3; the outside
 * review's F24). The bout is already decided when this opens: what you watch is the blows the
 * engine rolled, in order, at their own moments, never a show made up afterwards.
 */

export interface DuelShow {
  them: string;
  blows: DuelBlow[];
  won: boolean;
  /** What the duel's result said, shown once the bout ends. */
  text: string;
  /** A fight that is not a sparring bout (heaven's hunters): its own title and rules line. */
  title?: string;
  rules?: string;
}

const LABEL: Record<DuelPlayback, string> = { watch: 'Watch', fast: 'Fast', instant: 'Instant' };

/** The rules a duel is fought by, said where it is offered and while it plays (F24). */
export function DuelRules() {
  return (
    <span className="faint text-xs">
      A duel is a sparring bout, not a hunt: plain blows only, with no arts, no qi and no healing. Elements, critical blows and realm
      still count. The first driven below {Math.round(DUEL_CONCEDE_AT * 100)}% of their vitality concedes; after {DUEL_MAX_SEC} seconds,
      whoever has more left wins. Form on the day moves each side's blows up to {Math.round(DUEL_FORM_SWING * 100)}% either way, and
      yours leans with your luck. The odds shown are this same bout fought many times.
    </span>
  );
}

/** Watch, Fast or Instant, remembered on this device. */
export function DuelPlaybackChoice() {
  const { duelPlayback } = useSettings();
  return (
    <div className="row wrap" role="group" aria-label="How duels play out" style={{ gap: 6 }}>
      {DUEL_PLAYBACKS.map((p) => (
        <button key={p} className={`small${duelPlayback === p ? ' active' : ''}`} aria-pressed={duelPlayback === p} onClick={() => updateSettings({ duelPlayback: p })}>
          {LABEL[p]}
        </button>
      ))}
    </div>
  );
}

/** One blow, said in words. */
function blowText(b: DuelBlow, them: string): string {
  const who = b.by === 'you' ? 'You' : them;
  if (b.dmg <= 0) return `${who} ${b.by === 'you' ? 'miss' : 'misses'}.`;
  return `${who} ${b.by === 'you' ? 'strike' : 'strikes'} for ${fmt(b.dmg)}${b.crit ? ', a critical blow' : ''}.`;
}

export function DuelReplay({ show, onDone }: { show: DuelShow; onDone: () => void }) {
  const { duelPlayback } = useSettings();
  const end = show.blows.at(-1)?.t ?? 0;
  const [clock, setClock] = useState(0);
  const clockRef = useRef(0);
  const speedRef = useRef(DUEL_SPEED[duelPlayback]);
  speedRef.current = DUEL_SPEED[duelPlayback];
  const skip = () => {
    clockRef.current = end;
    setClock(end);
  };

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      clockRef.current = Math.min(end, clockRef.current + ((now - last) / 1000) * speedRef.current);
      last = now;
      setClock(clockRef.current);
      if (clockRef.current < end) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [end]);

  const done = clock >= end;
  const shown = show.blows.filter((b) => b.t <= clock);
  const last = shown.at(-1);
  const youPct = last?.youPct ?? 1;
  const themPct = last?.themPct ?? 1;

  return (
    <Modal title={show.title ?? `The duel with ${show.them}`} onClose={onDone}>
      <div className="duel-replay col">
        <div className="duel-sides">
          <div className="col duel-side">
            {last?.by === 'them' && last.dmg > 0 && <span key={shown.length} className="duel-hit" aria-hidden="true" />}
            <strong>You</strong>
            <Bar kind="hp" value={youPct * 100} max={100} ariaLabel="Your vitality" label={`${Math.round(youPct * 100)}%`} />
          </div>
          <div className="col duel-side">
            {last?.by === 'you' && last.dmg > 0 && <span key={shown.length} className="duel-hit" aria-hidden="true" />}
            <strong>{show.them}</strong>
            <Bar kind="hp" value={themPct * 100} max={100} ariaLabel={`${show.them}'s vitality`} label={`${Math.round(themPct * 100)}%`} />
          </div>
        </div>
        <ol className="duel-blows text-sm" aria-label="The blows so far">
          {shown.slice(-5).map((b, i) => (
            <li key={shown.length - 5 + i} className={b.by === 'you' ? 'jade' : b.dmg > 0 ? 'danger-text' : 'muted'}>
              {blowText(b, show.them)}
            </li>
          ))}
        </ol>
        <div aria-live="polite">
          {done && (
            <p className="col">
              <strong className={show.won ? 'jade' : 'danger-text'}>{show.won ? 'You win.' : `${show.them} wins.`}</strong>
              <span>{show.text}</span>
            </p>
          )}
        </div>
        {show.rules ? <span className="faint text-xs">{show.rules}</span> : <DuelRules />}
        <div className="spread wrap">
          <DuelPlaybackChoice />
          {done ? (
            <button className="primary" onClick={onDone}>
              Leave the sand
            </button>
          ) : (
            <button onClick={skip}>Skip to the end</button>
          )}
        </div>
      </div>
    </Modal>
  );
}
