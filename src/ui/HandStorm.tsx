import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { REALMS } from '../data/realms';
import { boltWords, SEASON_BOLT_NOTE } from './seasonHand';
import { GRAZE, plantBlocker, treasuresToRaise } from '../engine/systems/tribulation';
import { newStormClock, tickStorm, warnFor } from '../world3d/storm';
import { useSettings } from '../platform/settings';
import { Bar, ConfirmButton, Modal } from './components';
import { fmtBar, fmtInt } from './format';
import { STORM_SEAL } from './han';
import { typing } from './shortcuts';
import { useGame } from './useGame';

/**
 * The tribulation by hand (the roadmap's last piece of stage 6, for anyone who does not walk): the
 * storm the walk would bring down on you, on a disc of ground seen from above. The rules are the
 * walk's own (world3d/storm.ts): a mark finds you, follows, settles a moment before the bolt a little
 * ahead of where you are going, and strikes. Out from under it, a graze. Click or tap where to step,
 * or use the arrow keys or WASD.
 *
 * Only the bolt's line flashes, and never more than one a second (WCAG 2.3.1); with effects off or
 * reduced motion there is no flash, and the mark and the counter tell it all.
 */

/** The ground: a disc this many of the walk's metres across from its centre. */
const ARENA = 9;
/** How fast you step, in those metres a second: a little under the walk's run. */
const SPEED = 6.5;
const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

export function HandStorm() {
  const game = useGame();
  const s = game.state;
  const storm = s.storm;
  const settings = useSettings();
  const flashes = settings.visualEffects && !settings.reducedMotion;
  // The storm's own count: a courted storm, heaven's disfavour and the Dao of Heaven change it.
  const stormTarget = storm?.target ?? -1;
  const total = useMemo(() => (stormTarget >= 0 ? game.stormTotal() : 0), [game, stormTarget]);
  const totalRef = useRef(total);
  useEffect(() => {
    totalRef.current = total;
  }, [total]);
  const me = useRef({ x: 0, z: 0, vx: 0, vz: 0 });
  const goal = useRef<{ x: number; z: number } | null>(null);
  const held = useRef(new Set<string>());
  const clock = useRef(newStormClock(storm?.bolt ?? 0));
  const svg = useRef<SVGSVGElement>(null);
  const [, setFrame] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [strike, setStrike] = useState<{ x: number; z: number; id: number } | null>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      // A field being typed in (quick search opens over the storm) keeps its letters and arrows.
      // The storm's own buttons have no use for these keys, so they step you whatever has focus.
      if (!KEYS[e.code] || typing(e)) return;
      e.preventDefault();
      held.current.add(e.code);
      goal.current = null;
    };
    const up = (e: KeyboardEvent) => held.current.delete(e.code);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    let last = performance.now();
    let raf = 0;
    const loop = (t: number) => {
      const dt = Math.min(0.25, (t - last) / 1000);
      last = t;
      const p = me.current;
      // Where to step: the keys held, or toward the spot pressed.
      let dx = 0;
      let dz = 0;
      for (const k of held.current) {
        dx += KEYS[k][0];
        dz += KEYS[k][1];
      }
      if (!dx && !dz && goal.current) {
        dx = goal.current.x - p.x;
        dz = goal.current.z - p.z;
        if (Math.hypot(dx, dz) < 0.15) {
          goal.current = null;
          dx = dz = 0;
        }
      }
      const len = Math.hypot(dx, dz);
      p.vx = len ? (dx / len) * SPEED : 0;
      p.vz = len ? (dz / len) * SPEED : 0;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      const out = Math.hypot(p.x, p.z);
      if (out > ARENA) {
        p.x *= ARENA / out;
        p.z *= ARENA / out;
      }
      const g = game.state.storm;
      if (g) {
        const mark = clock.current.mark;
        const hit = tickStorm(clock.current, dt, p, totalRef.current);
        if (hit.struck) {
          if (mark) setStrike({ x: mark.x, z: mark.z, id: hit.i });
          const r = game.stormBolt(hit.graze, { x: p.x, z: p.z });
          if (r) {
            const b = r.bolt;
            setNote(
              b.companion
                ? 'Your Dao companion throws themself in front of the bolt and takes it.'
                : b.treasure && b.damage === 0
                  ? `The ${b.treasure} drinks the bolt whole.`
                  : b.damage === 0
                    ? 'A figure in grey stands in the bolt’s path and takes it for you.'
                    : `${b.treasure ? `The ${b.treasure} takes half of it. ` : ''}${boltWords(hit.graze, game.state.legacy.seasonal, fmtInt(b.damage))}${b.inArray ? ' Your array takes some of it.' : ''}`,
            );
          }
        }
      }
      setFrame((n) => (n + 1) % 1_000_000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [game]);

  if (!storm) return null;
  const step = (e: PointerEvent<SVGSVGElement>) => {
    const el = svg.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    goal.current = { x: ((e.clientX - box.left) / box.width - 0.5) * 2 * (ARENA + 1), z: ((e.clientY - box.top) / box.height - 0.5) * 2 * (ARENA + 1) };
  };
  const mark = clock.current.mark;
  const p = me.current;
  const hpShown = Math.min(storm.hp, s.player.hp);
  const plantNo = plantBlocker(s);
  const toRaise = treasuresToRaise(s).length;
  const shownStrike = flashes && strike && strike.id === storm.bolt - 1 ? strike : null;

  return (
    <Modal title={`The tribulation of ${REALMS[storm.target].name}`} seal={STORM_SEAL}>
      <div className="col stack-2">
        <div className="spread wrap">
          <span className="muted text-sm">
            Bolt {Math.min(storm.bolt + 1, total)} of {total}
          </span>
          <span className="faint text-xs">Click or tap where to step, or use the arrow keys. {s.legacy.seasonal ? SEASON_BOLT_NOTE : `A graze is ${Math.round(GRAZE * 100)}% weaker.`}</span>
        </div>
        <Bar kind="hp" tall value={hpShown} max={s.player.hp > 0 ? Math.max(hpShown, storm.hp) : 1} label={`${fmtBar(hpShown)} vitality`} />
        <svg
          ref={svg}
          className="hand-storm"
          viewBox={`${-(ARENA + 1)} ${-(ARENA + 1)} ${2 * (ARENA + 1)} ${2 * (ARENA + 1)}`}
          role="img"
          aria-label={mark ? `A mark ${mark.settled ? 'has settled' : 'is following you'}. Step out from under it.` : 'The clouds gather.'}
          onPointerDown={step}
        >
          <circle className="hs-ground" r={ARENA} />
          {storm.array && <circle className="hs-array" cx={storm.array.x} cy={storm.array.z} r={3} />}
          {mark && (
            <g>
              <circle className={`hs-mark ${mark.settled ? 'settled' : ''}`} cx={mark.x} cy={mark.z} r={mark.r} />
              <circle className="hs-fill" cx={mark.x} cy={mark.z} r={mark.r * Math.max(0, 1 - mark.left / warnFor(mark.i))} />
            </g>
          )}
          {shownStrike && <line key={shownStrike.id} className="hs-bolt" x1={shownStrike.x} y1={-(ARENA + 1)} x2={shownStrike.x} y2={shownStrike.z} />}
          <circle className="hs-me" cx={p.x} cy={p.z} r={0.55} />
          {storm.raised !== null && <circle className="hs-raised" cx={p.x} cy={p.z - 1.1} r={0.3} />}
        </svg>
        <span role="status" className="text-sm" style={{ minHeight: '1.4em' }}>
          {note ?? 'Dark clouds gather. Each bolt marks the ground first: get out from under it.'}
        </span>
        <div className="row wrap">
          <button className="small" disabled={!!plantNo} title={plantNo ?? undefined} onClick={() => game.plantArray({ x: p.x, z: p.z }) && setNote('Your array stands around you. Bolts that find you inside it are weaker.')}>
            Plant your warding array
          </button>
          <button className="small" disabled={!toRaise} onClick={() => { const name = game.raiseTreasure(); setNote(name ? `You hold the ${name} up against the sky. It will meet the next bolt.` : 'You have no treasure left to raise.'); }}>
            Raise a treasure ({toRaise})
          </button>
          <ConfirmButton className="small danger" question="Turn away? Every bolt still to come strikes in full." confirm="Turn away" onConfirm={() => game.abandonStorm()}>
            Turn away
          </ConfirmButton>
        </div>
      </div>
    </Modal>
  );
}
