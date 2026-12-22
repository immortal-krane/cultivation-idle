import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode, type RefObject } from 'react';
import * as THREE from 'three';
import type { Furnishing } from '../data/abodeRooms';
import {
  ARRAY_LENGTH, ARRAY_POINTS, arrayLit, arrayYourTurn, COOK_ITEMS, cookNeedle, cookZone, FIRE_SECONDS, fireBand, FORGE_WINDOW, INK_STROKES, inkAt, playScore, pressPlay, stepPlay,
  WIND_JOINTS, windMark, GLYPH_NODES, glyphNode, type HandPlay, type InkGame,
} from './handGames';
import type { HandSkill } from './handStations';
import { ownKey, typing } from '../ui/shortcuts';
import { createHandInput } from './handInput';
import { NO_INK_LAYER } from './InkPass';

/**
 * Working a craft by hand at its station (handGames.ts, engine/systems/handcraft.ts): the panel over
 * the room while a game is under way, and what the station does in the room meanwhile. One loop
 * runs every game: each frame steps it with what you hold, and a press acts on it. Hold or press
 * with the panel's button, or Space; the array's points with 1 to 8.
 */

/** The games played by holding (the fire, the brush, the spring); the others by pressing. */
const HELD: Partial<Record<HandSkill, true>> = { alchemy: true, talismans: true, puppetry: true };

const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;

export function HandWork({ play, note, onDone, onCancel }: { play: RefObject<HandPlay | null>; note?: string; onDone: (score: number) => void; onCancel: () => void }) {
  const [, redraw] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  // What the panel's buttons do, set up with the loop below.
  const act = useRef({ hold: (on: boolean) => void on, press: (point?: number) => void point });
  const input = useRef(createHandInput());
  useEffect(() => {
    const inp = input.current;
    inp.reset();
    act.current = {
      hold: (on) => {
        inp.pointerHold(on);
      },
      press: (point) => {
        if (play.current) play.current = pressPlay(play.current, point);
      },
    };
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = play.current;
      if (!p) return;
      const next = stepPlay(p, inp.held(), Math.min(0.1, (now - last) / 1000));
      last = now;
      play.current = next;
      redraw((n) => n + 1);
      const score = playScore(next);
      if (score !== null) {
        done.current(score);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const key = (down: boolean) => (e: KeyboardEvent) => {
      const p = play.current;
      if (!p) return;
      // A field being typed in keeps every key, and another control that holds the keyboard focus
      // (Step back) keeps its own Space: taken here, it worked the craft and never stepped back. The
      // panel's own buttons are made to work with the keys below. A key let go there still lets go.
      const panels = e.target instanceof Element && !!e.target.closest('.hand-stoke, .hand-point');
      if (e.code === 'Space' ? ownKey(e) && !panels : typing(e)) {
        if (!down) inp.keyUp(e.code);
        return;
      }
      const digit = /^Digit([1-8])$/.exec(e.code);
      if (p.skill === 'formations' && digit) {
        e.preventDefault();
        if (down && !e.repeat) act.current.press(Number(digit[1]) - 1);
        return;
      }
      if (e.code !== 'Space') {
        if (down) inp.keyDown(e.code, e.repeat);
        return;
      }
      e.preventDefault();
      if (down) inp.keyDown(e.code, e.repeat);
      else inp.keyUp(e.code);
      // Held games read the key from the input; the others act once per press.
      if (down && !HELD[p.skill] && inp.spacePress(e.repeat)) act.current.press();
    };
    // The keyup can land outside the game: letting go there must not leave the key held.
    const lose = () => inp.reset();
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') inp.reset();
    };
    window.addEventListener('blur', lose);
    document.addEventListener('visibilitychange', onVisibility);
    const onDown = key(true);
    const onUp = key(false);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', lose);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [play]);

  const p = play.current;
  if (!p) return null;
  const hold = (on: boolean) => () => act.current.hold(on);
  const holdKey = (down: boolean) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    e.preventDefault();
    if (down && e.repeat) return;
    input.current.buttonKey(e.code, down);
  };
  const holdButton = (label: string) => (
    <button
      type="button"
      className="primary hand-stoke"
      onPointerDown={hold(true)}
      onPointerUp={hold(false)}
      onPointerLeave={hold(false)}
      onPointerCancel={hold(false)}
      onKeyDown={holdKey(true)}
      onKeyUp={holdKey(false)}
      onBlur={() => input.current.buttonKey('Enter', false)}
    >
      {label} <kbd>Space</kbd>
    </button>
  );
  const pressButton = (label: string) => (
    <button type="button" className="primary hand-stoke" onPointerDown={() => act.current.press()} onClick={(e) => input.current.click(e.detail) && act.current.press()}>
      {label} <kbd>Space</kbd>
    </button>
  );

  let title = '';
  let body: ReactNode = null;
  switch (p.skill) {
    case 'alchemy': {
      const g = p.g;
      const band = fireBand(g.t);
      title = 'Keep the fire in the band';
      body = (
        <>
          <span className="text-sm">{['Warm it gently', 'Now hotter', 'Ease it down to finish'][band.stage]}</span>
          <div className="hand-gauge" role="meter" aria-label="The fire's heat" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(g.heat * 100)}>
            <span className="hand-band" style={{ left: pct(band.lo), width: pct(band.hi - band.lo) }} />
            <span className="hand-needle" style={{ left: pct(g.heat) }} />
          </div>
          <div className="hand-time" aria-hidden="true">
            <span style={{ width: pct(g.t / FIRE_SECONDS) }} />
          </div>
          {holdButton('Hold to stoke')}
        </>
      );
      break;
    }
    case 'forging': {
      const g = p.g;
      // Two seconds of the lane ahead of the line; the line a sixth of the way in.
      const AHEAD = 2;
      const LINE = 1 / 6;
      const words = { clean: 'Clean', close: 'Close', miss: 'Missed' } as const;
      title = 'Strike as each mark reaches the line';
      body = (
        <>
          <span className="text-sm" aria-live="polite">{g.last && g.t - g.last.at < 0.5 ? words[g.last.how] : ' '}</span>
          <div className="hand-lane" aria-hidden="true">
            <span className="hand-line" style={{ left: pct(LINE) }} />
            {g.beats.map((b, i) => {
              const x = LINE + (b - g.t) / AHEAD;
              if (g.hits[i] !== null || x < -0.05 || x > 1.05 || b - g.t < -FORGE_WINDOW) return null;
              return <span key={i} className="hand-mark" style={{ left: pct(x) }} />;
            })}
          </div>
          {pressButton('Strike')}
        </>
      );
      break;
    }
    case 'talismans': {
      const g = p.g;
      title = 'Ink the strokes, lift over the gaps';
      body = (
        <>
          <span className="text-sm">Hold to press the brush down</span>
          <InkStrip g={g} />
          {holdButton('Hold to ink')}
        </>
      );
      break;
    }
    case 'cuisine': {
      const g = p.g;
      const zone = cookZone(g);
      title = 'Take each off the heat just as it is done';
      body = (
        <>
          <span className="text-sm">
            Ingredient {Math.min(g.item + 1, COOK_ITEMS)} of {COOK_ITEMS}
          </span>
          <div className="hand-gauge hand-cook" role="meter" aria-label="How done it is" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(cookNeedle(g) * 100)}>
            <span className="hand-band" style={{ left: pct(zone.mid - zone.half), width: pct(zone.half * 2) }} />
            <span className="hand-needle" style={{ left: pct(cookNeedle(g)) }} />
          </div>
          {pressButton('Take it off the heat')}
        </>
      );
      break;
    }
    case 'formations': {
      const g = p.g;
      const lit = arrayLit(g);
      const yours = arrayYourTurn(g);
      const flash = g.last && g.t - g.last.at < 0.35 ? g.last : null;
      title = yours ? 'Lay the points in the order shown' : 'Watch the array';
      body = (
        <>
          <span className="text-sm" aria-live="polite">
            {yours ? `Laid ${g.laid} of ${ARRAY_LENGTH}` : 'It lights its points one by one'}
          </span>
          <div className="hand-array">
            {Array.from({ length: ARRAY_POINTS }, (_, i) => {
              const angle = (i / ARRAY_POINTS) * Math.PI * 2 - Math.PI / 2;
              const state = lit === i ? 'lit' : flash?.point === i ? (flash.right ? 'right' : 'wrong') : '';
              return (
                <button
                  key={i}
                  type="button"
                  className={`hand-point ${state}`}
                  disabled={!yours}
                  aria-label={`Point ${i + 1}`}
                  style={{ left: pct(0.5 + Math.cos(angle) * 0.4), top: pct(0.5 + Math.sin(angle) * 0.4) }}
                  onPointerDown={() => act.current.press(i)}
                  onKeyDown={(e) => {
                    if (!input.current.pointKey(e.code, e.repeat)) return;
                    e.preventDefault();
                    act.current.press(i);
                  }}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </>
      );
      break;
    }
    case 'puppetry': {
      const g = p.g;
      const mark = windMark(g);
      const words = { set: 'Set', loose: 'Too loose', tight: 'Too tight', snapped: 'Snapped' } as const;
      title = 'Let go when the spring is in the mark';
      body = (
        <>
          <span className="text-sm" aria-live="polite">
            Joint {Math.min(g.joint + 1, WIND_JOINTS)} of {WIND_JOINTS}
            {g.last ? ` · ${words[g.last]}` : ''}
          </span>
          <div className="hand-gauge hand-wind" role="meter" aria-label="The spring's tension" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(g.tension * 100)}>
            <span className="hand-band" style={{ left: pct(mark.mid - mark.half), width: pct(mark.half * 2) }} />
            <span className="hand-fill" style={{ width: pct(g.tension) }} />
          </div>
          {holdButton('Hold to wind')}
        </>
      );
      break;
    }
    case 'enchanting': {
      const g = p.g;
      const sealed = g.sealed.filter(Boolean).length;
      const flash = g.last && g.t - g.last.at < 0.35 ? g.last : null;
      const ring = (turn: number, r = 0.4) => ({ left: pct(0.5 + Math.cos(turn * Math.PI * 2 - Math.PI / 2) * r), top: pct(0.5 + Math.sin(turn * Math.PI * 2 - Math.PI / 2) * r) });
      title = 'Seal each node as the light crosses it';
      body = (
        <>
          <span className="text-sm" aria-live="polite">
            Sealed {sealed} of {GLYPH_NODES}
            {flash ? (flash.node === null ? ' · The stylus slipped' : ' · Sealed') : ''}
          </span>
          <div className="hand-array" aria-hidden="true">
            {g.sealed.map((done, i) => (
              <span key={i} className={`hand-point hand-node ${done ? 'right' : ''}`} style={ring(glyphNode(i))} />
            ))}
            <span className="hand-runner" style={ring(g.at % 1)} />
          </div>
          {pressButton('Seal')}
        </>
      );
      break;
    }
  }
  return (
    <aside className="walk-hud hand-work" aria-label={title}>
      <strong>{title}</strong>
      {body}
      {note && <span className="text-xs">{note}</span>}
      <button type="button" className="small" onClick={onCancel}>
        Step back <kbd>Esc</kbd>
      </button>
    </aside>
  );
}

/** The talisman's paper: its strokes faint, the brush's ink laid on them, red where it blotted a gap. */
function InkStrip({ g }: { g: InkGame }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    const x = c?.getContext('2d');
    if (!c || !x) return;
    const w = c.width;
    const h = c.height;
    x.fillStyle = '#efe6cf';
    x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(46, 36, 25, 0.18)';
    for (const [a, b] of INK_STROKES) x.fillRect(a * w, h * 0.3, (b - a) * w, h * 0.4);
    for (const m of g.marks) {
      x.fillStyle = m.good ? '#1d1712' : '#a8322a';
      x.fillRect(m.at * w - 2, h * 0.26, 4, h * 0.48);
    }
    // The brush.
    x.fillStyle = '#c9a24a';
    x.fillRect(inkAt(g) * w - 2, 0, 4, h);
  }, [g]);
  return <canvas ref={canvas} className="hand-paper" width={400} height={56} aria-hidden="true" />;
}

/** What a station does while you work it: the fire under the cauldron, the anvil's flashes, or a warm light over the work. */
export function StationFx({ p, play }: { p: Furnishing; play: RefObject<HandPlay | null> }) {
  const skill = play.current?.skill;
  if (skill === 'alchemy') return <FireUnder p={p} play={play} />;
  if (skill === 'forging') return <AnvilSparks p={p} play={play} />;
  return <WorkLight p={p} play={play} />;
}

/** The fire under a cauldron you are tending: tongues of flame and a glow, as high as the heat. */
function FireUnder({ p, play }: { p: Furnishing; play: RefObject<HandPlay | null> }) {
  const flames = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ff8a3a', transparent: true, opacity: 0.85 }), []);
  useFrame(({ clock }) => {
    const now = play.current;
    const heat = now?.skill === 'alchemy' ? now.g.heat : 0;
    if (light.current) light.current.intensity = 0.6 + heat * 7;
    flames.current?.children.forEach((c, i) => {
      c.scale.y = 0.25 + heat * 1.6 + Math.sin(clock.elapsedTime * 9 + i * 1.7) * 0.12 * (0.3 + heat);
    });
    mat.color.setHSL(0.07 - heat * 0.04, 1, 0.5 + heat * 0.1);
  });
  return (
    <group position={[p.x, 0, p.z]}>
      <pointLight ref={light} position={[0, 0.5, 0]} color="#ff9a4a" distance={5} />
      <group ref={flames}>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} material={mat} position={[Math.sin((i / 7) * Math.PI * 2) * 0.42, 0.18, Math.cos((i / 7) * Math.PI * 2) * 0.42]} ref={(m) => m?.layers.set(NO_INK_LAYER)}>
            <coneGeometry args={[0.1, 0.35, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** The flash of a hammer strike on the anvil, and the blade on it glowing brighter the more it is worked. */
function AnvilSparks({ p, play }: { p: Furnishing; play: RefObject<HandPlay | null> }) {
  const light = useRef<THREE.PointLight>(null);
  const glow = useRef<THREE.Mesh>(null);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ff9a3a', transparent: true, opacity: 0.9 }), []);
  useFrame(() => {
    const now = play.current;
    const g = now?.skill === 'forging' ? now.g : null;
    const since = g?.last ? g.t - g.last.at : 9;
    const flash = g?.last && g.last.how !== 'miss' && since < 0.25 ? 1 - since / 0.25 : 0;
    if (light.current) light.current.intensity = 0.8 + flash * (g?.last?.how === 'clean' ? 9 : 5);
    const worked = g ? g.hits.filter((h) => h !== null).length / g.hits.length : 0;
    mat.color.setHSL(0.06 + worked * 0.05, 1, 0.5 + flash * 0.3);
    if (glow.current) glow.current.scale.setScalar(1 + flash * 0.15);
  });
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, p.rot, 0]}>
      <pointLight ref={light} position={[0, 1.4, -0.3]} color="#ffb060" distance={5} />
      <mesh ref={glow} material={mat} position={[0, 0.93, 0]}>
        <boxGeometry args={[0.9, 0.04, 0.12]} />
      </mesh>
    </group>
  );
}

/** A warm light over the work: brighter while you hold the brush, the spring, or the array waits on you. */
function WorkLight({ p, play }: { p: Furnishing; play: RefObject<HandPlay | null> }) {
  const light = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const now = play.current;
    const lit = now?.skill === 'formations' && arrayLit(now.g) !== null;
    if (light.current) light.current.intensity = 1.6 + (lit ? 4 : 0) + Math.sin(clock.elapsedTime * 3) * 0.2;
  });
  return <pointLight ref={light} position={[p.x, 1.8, p.z]} color="#ffd9a0" distance={6} />;
}
