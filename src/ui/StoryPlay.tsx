import { useEffect, useRef, useState } from 'react';
import { STANCES, type StoryPlay, type Stance } from '../data/storyPlay';
import type { StoryFightResult } from '../engine/systems/storyPlay';
import { fireBand, fireDone, fireScore, fireStep, startFire, FIRE_SECONDS, type FireGame } from '../world3d/handGames';
import { useSettings } from '../platform/settings';
import { Bar } from './components';
import { SEASON_HAND_NOTE } from './seasonHand';
import { DuelPlaybackChoice } from './DuelReplay';
import { DUEL_SPEED } from './duelSpeed';
import { fmt } from './format';

/**
 * A scene you play (data/storyPlay.ts, roadmap stage 45, release 3), drawn in the story's own band:
 * a fight met with a stance and then shown blow by blow, or the alchemy fire held in its band.
 * Either can be let play itself out, and the story goes on to the same place whatever happens.
 */
export function StoryPlayPanel({
  play,
  onFight,
  onCraft,
  seasonal = false,
}: {
  play: StoryPlay;
  /** In a season a craft counts the same however it goes (ui/seasonHand.ts). */
  seasonal?: boolean;
  onFight: (stance: Stance | null) => void;
  onCraft: (score: number) => void;
}) {
  return (
    <div className="col stack-2 story-play">
      <p className="story-prompt">{play.prompt}</p>
      {play.kind === 'fight' ? (
        <div className="col stack-2" role="group" aria-label={`How do you meet ${play.foe}?`}>
          {STANCES.map((s) => (
            <button key={s.id} className="primary story-option" onClick={() => onFight(s.id)}>
              {s.label} <span className="text-xs">· {s.what}</span>
            </button>
          ))}
          <button className="small" style={{ alignSelf: 'flex-start' }} onClick={() => onFight(null)}>
            Let it play out
          </button>
        </div>
      ) : (
        <>
          <StoryFire onDone={onCraft} />
          {seasonal && <span className="faint text-xs">{SEASON_HAND_NOTE}</span>}
        </>
      )}
    </div>
  );
}

/** The alchemy fire, held in its band for the refining's three stages (world3d/handGames.ts). */
function StoryFire({ onDone }: { onDone: (score: number) => void }) {
  const [game, setGame] = useState<FireGame | null>(null);
  const stoking = useRef(false);
  const done = useRef(false);

  useEffect(() => {
    if (!game || done.current) return;
    let frame = 0;
    let last = performance.now();
    let g = game;
    const step = (now: number) => {
      g = fireStep(g, stoking.current, Math.min(0.1, (now - last) / 1000));
      last = now;
      setGame(g);
      if (fireDone(g)) {
        done.current = true;
        onDone(fireScore(g));
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // Started once; the loop carries its own copy of the game from there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game === null]);

  if (!game) {
    return (
      <div className="row wrap">
        <button className="primary" onClick={() => setGame(startFire())}>
          Light the fire
        </button>
        <button className="small" onClick={() => onDone(0)}>
          Let it play out
        </button>
      </div>
    );
  }
  const band = fireBand(game.t);
  const hold = (on: boolean) => () => {
    stoking.current = on;
  };
  return (
    <div className="col stack-2">
      <div className="story-fire" role="meter" aria-label="The fire" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(game.heat * 100)}>
        <span className="story-fire-band" style={{ left: `${band.lo * 100}%`, width: `${(band.hi - band.lo) * 100}%` }} />
        <span className="story-fire-heat" style={{ left: `${game.heat * 100}%` }} />
      </div>
      <span className="faint text-xs">
        Stage {band.stage + 1} of 3 · {Math.ceil(FIRE_SECONDS - game.t)}s left · in the band {Math.round(fireScore(game) * 100)}% so far
      </span>
      <button
        className="primary"
        onPointerDown={hold(true)}
        onPointerUp={hold(false)}
        onPointerLeave={hold(false)}
        onPointerCancel={hold(false)}
        onBlur={hold(false)}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            stoking.current = true;
          }
        }}
        onKeyUp={hold(false)}
      >
        Hold to stoke the fire
      </button>
    </div>
  );
}

/** A story fight shown blow by blow, at the speed chosen for duels. */
export function StoryFightShow({ fight, onDone }: { fight: StoryFightResult; onDone: () => void }) {
  const { duelPlayback } = useSettings();
  const end = fight.blows.at(-1)?.t ?? 0;
  const [clock, setClock] = useState(0);
  const clockRef = useRef(0);
  const speed = useRef(DUEL_SPEED[duelPlayback]);
  speed.current = DUEL_SPEED[duelPlayback];

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      clockRef.current = Math.min(end, clockRef.current + ((now - last) / 1000) * speed.current);
      last = now;
      setClock(clockRef.current);
      if (clockRef.current < end) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [end]);

  const finished = clock >= end;
  const shown = fight.blows.filter((b) => b.t <= clock);
  const last = shown.at(-1);
  const line = (b: (typeof shown)[number]) =>
    b.dmg <= 0 ? `${b.by === 'you' ? 'You miss' : `${fight.foe} misses`}.` : `${b.by === 'you' ? 'You strike' : `${fight.foe} strikes`} for ${fmt(b.dmg)}${b.crit ? ', a critical blow' : ''}.`;
  return (
    <div className="col stack-2 story-play">
      <div className="duel-sides">
        <div className="col duel-side">
          <strong>You</strong>
          <Bar kind="hp" value={(last?.youPct ?? 1) * 100} max={100} ariaLabel="Your vitality" label={`${Math.round((last?.youPct ?? 1) * 100)}%`} />
        </div>
        <div className="col duel-side">
          <strong>{fight.foe}</strong>
          <Bar kind="hp" value={(last?.themPct ?? 1) * 100} max={100} ariaLabel={`${fight.foe}'s vitality`} label={`${Math.round((last?.themPct ?? 1) * 100)}%`} />
        </div>
      </div>
      <ol className="duel-blows text-sm" aria-label="The blows so far">
        {shown.slice(-3).map((b, i) => (
          <li key={shown.length - 3 + i} className={b.by === 'you' ? 'jade' : b.dmg > 0 ? 'danger-text' : 'muted'}>
            {line(b)}
          </li>
        ))}
      </ol>
      <div className="spread wrap">
        <DuelPlaybackChoice />
        {finished ? (
          <button className="primary" onClick={onDone}>
            {fight.won ? 'You hold the field' : `${fight.foe} has the better of it`}
          </button>
        ) : (
          <button
            onClick={() => {
              clockRef.current = end;
              setClock(end);
            }}
          >
            Skip to the end
          </button>
        )}
      </div>
    </div>
  );
}
