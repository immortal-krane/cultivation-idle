import { useEffect, useRef, useState } from 'react';
import { REALMS } from '../data/realms';
import { SCENE_BEATS, sceneTheme } from '../data/breakthroughScenes';
import { SEASON_HAND } from '../data/rankedStart';
import { SEASON_HAND_NOTE } from './seasonHand';
import { plainGraded, SCENE_CHANCE, SCENE_CLEAN, sceneBlocker, sceneScore } from '../engine/systems/peak';
import { useSettings } from '../platform/settings';
import { Modal } from './components';
import { useGame } from './useGame';

/**
 * The breakthrough scene (roadmap stage 59, release 2): five beats drawn from what the realm means,
 * each met by pressing as the moving point crosses the marked span. Never needed: Attempt without it
 * is exactly today's try. Played once a try; leaving part-way keeps the beats met so far.
 *
 * Nothing flashes. With reduced motion the point moves more slowly, and a hit or a miss is said in
 * words as well as colour.
 */

/** Where each beat's span sits along the track (its middle, 0 to 1), turned by the realm so they differ. */
const SPANS = [0.3, 0.72, 0.48, 0.82, 0.22];
const SPAN_WIDTH = 0.2;

function spanAt(target: number, beat: number): number {
  return SPANS[(beat + target) % SPANS.length];
}

/** Seconds for the point to cross the track and come back: quicker in later realms, slower with reduced motion. */
function period(target: number, reduced: boolean): number {
  return Math.max(1.1, 2 - target * 0.04) * (reduced ? 1.6 : 1);
}

export function SceneChoice() {
  const game = useGame();
  const s = game.state;
  const [open, setOpen] = useState(false);
  const target = s.player.realm + 1;
  const played = s.player.scene?.realm === target;
  const blocked = sceneBlocker(s);
  if (!played && blocked) return null;
  const theme = sceneTheme(target);
  const score = sceneScore(s);
  return (
    <div className="col stack-1">
      {played ? (
        <div className="text-sm">
          {theme.title}: <strong>{Math.round(score * SCENE_BEATS)} of {SCENE_BEATS}</strong> in time, +{Math.round(score * SCENE_CHANCE * 100)}% chance
          {score >= SCENE_CLEAN && plainGraded(target) ? ', and clean: it makes up for one missed check of the grade' : ''}. It stands until you attempt.
        </div>
      ) : (
        <>
          <button onClick={() => setOpen(true)}>Play the breakthrough: {theme.title.toLowerCase()}</button>
          <div className="faint text-xs">
            Five beats, each met by a press in time. {s.legacy.seasonal ? SEASON_HAND_NOTE : `Up to ${Math.round(SCENE_CHANCE * 100)}% more chance and a finer result.`} Optional: Attempt without it is the usual try.
          </div>
        </>
      )}
      {open && <SceneModal target={target} onClose={() => setOpen(false)} />}
    </div>
  );
}

function SceneModal({ target, onClose }: { target: number; onClose: () => void }) {
  const game = useGame();
  const { reducedMotion } = useSettings();
  const theme = sceneTheme(target);
  const [results, setResults] = useState<boolean[]>([]);
  const [pause, setPause] = useState(false);
  const pos = useRef(0);
  const point = useRef<HTMLDivElement>(null);
  const kept = useRef(false);
  const wentDown = useRef(false);
  const done = results.length >= SCENE_BEATS;
  const beat = Math.min(results.length, SCENE_BEATS - 1);
  const mid = spanAt(target, beat);
  const hits = results.filter(Boolean).length;
  // What the engine keeps of it (systems/peak.ts, playScene).
  const seasonal = game.state.legacy.seasonal;
  const counted = seasonal ? Math.round(SCENE_BEATS * SEASON_HAND) : hits;

  useEffect(() => {
    if (done || pause) return;
    const start = performance.now();
    const p = period(target, reducedMotion);
    let raf = 0;
    const step = (now: number) => {
      const t = ((now - start) / 1000 / p) % 1;
      pos.current = t < 0.5 ? t * 2 : 2 - t * 2;
      if (point.current) point.current.style.left = `${pos.current * 100}%`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [done, pause, target, reducedMotion, results.length]);

  const keep = () => {
    if (kept.current) return;
    kept.current = true;
    game.playScene(hits);
  };

  const press = () => {
    if (done || pause) return;
    const hit = Math.abs(pos.current - mid) <= SPAN_WIDTH / 2;
    setResults((r) => [...r, hit]);
    setPause(true);
    window.setTimeout(() => setPause(false), 450);
  };

  // Leaving part-way keeps what was met so far: a scene is played once a try.
  const close = () => {
    if (results.length > 0) keep();
    onClose();
  };

  return (
    <Modal title={theme.title} onClose={close}>
      <div className="col stack-2 scene">
        <div className="muted text-sm">{theme.intro}</div>
        {!done ? (
          <>
            <div className="spread text-sm">
              <strong>{theme.beats[beat]}</strong>
              <span className="faint">
                Beat {results.length + 1} of {SCENE_BEATS}
              </span>
            </div>
            <div className="scene-track" aria-hidden="true">
              <div className="scene-span" style={{ left: `${(mid - SPAN_WIDTH / 2) * 100}%`, width: `${SPAN_WIDTH * 100}%` }} />
              <div className="scene-point" ref={point} />
            </div>
            {/* Counted the moment the button goes down, as the words below say: a click is only heard
                when the mouse is let go, so the beat was judged at the release (Pinbat, 2026-12-06). */}
            <button
              className="primary"
              data-autofocus
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                wentDown.current = true;
                press();
              }}
              onKeyDown={(e) => {
                if (e.key !== ' ' && e.key !== 'Enter') return;
                e.preventDefault();
                if (e.repeat) return;
                wentDown.current = true;
                press();
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
              }}
              onClick={() => {
                // The click that follows a press already counted; one with no press before it is a
                // screen reader or a switch activating the button.
                if (wentDown.current) wentDown.current = false;
                else press();
              }}
            >
              Now
            </button>
            <div className="faint text-xs">Press as the point crosses the marked span: Space, Enter, a click or a tap. It counts the moment you press down.</div>
          </>
        ) : (
          <div className="text-sm">
            {hits} of {SCENE_BEATS} in time. {counted / SCENE_BEATS >= SCENE_CLEAN ? theme.clean : theme.rough}
            {seasonal && <div className="faint text-xs">{SEASON_HAND_NOTE}</div>}
            <div className="faint text-xs">
              +{Math.round((counted / SCENE_BEATS) * SCENE_CHANCE * 100)}% chance for this try into {REALMS[target].name}, and a finer result.
            </div>
          </div>
        )}
        <ol className="scene-beats" aria-label="Beats so far">
          {results.map((hit, i) => (
            <li key={i} className={hit ? 'hit' : 'miss'}>
              {theme.beats[i]}: {hit ? 'in time' : 'missed'}
            </li>
          ))}
        </ol>
        {done && (
          <div className="row wrap confirm-row">
            <button
              className="primary"
              data-autofocus
              onClick={() => {
                keep();
                onClose();
              }}
            >
              Keep it for the attempt
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
