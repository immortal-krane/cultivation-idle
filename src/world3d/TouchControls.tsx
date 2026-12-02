import { useRef, useState, type RefObject } from 'react';
import type { Held } from './controller';
import { STICK, stickToHeld } from './touch';
import type { Walker } from './walker';

/**
 * The thumbstick on its own: a push sets which way to walk, a release stops. The walk passes it the
 * walker; the abode's rooms and a town's buildings (RoomMode.tsx, InteriorMode.tsx) their `held`.
 */
export function MoveStick({ onHold }: { onHold: (h: Held) => void }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const held = useRef<number | null>(null);
  const centre = useRef({ x: 0, y: 0 });

  const push = (clientX: number, clientY: number) => {
    let dx = clientX - centre.current.x;
    let dy = clientY - centre.current.y;
    const d = Math.hypot(dx, dy);
    if (d > STICK) {
      dx = (dx / d) * STICK;
      dy = (dy / d) * STICK;
    }
    setKnob({ x: dx, y: dy });
    onHold({ ...stickToHeld(clientX - centre.current.x, clientY - centre.current.y), jump: false });
  };
  const release = () => {
    held.current = null;
    setKnob({ x: 0, y: 0 });
    onHold({ forward: 0, right: 0, sprint: false, jump: false });
  };

  return (
    <div
      className="walk-stick"
      role="application"
      aria-label="Walk: push the stick the way to go, all the way to run"
      onPointerDown={(e) => {
        e.stopPropagation();
        const r = e.currentTarget.getBoundingClientRect();
        centre.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        held.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        push(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (held.current !== e.pointerId) return;
        e.stopPropagation();
        push(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (held.current === e.pointerId) release();
      }}
      onPointerCancel={release}
    >
      <span className="walk-stick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
}

/** Walking about a room on a phone: the stick alone, into the room's `held` (no jumping or fighting indoors). */
export function RoomTouch({ held, hidden }: { held: RefObject<Held>; hidden?: boolean }) {
  if (hidden) return null;
  return (
    <div className="walk-hud walk-touch room-touch">
      <MoveStick onHold={(h) => (held.current = h)} />
    </div>
  );
}

/**
 * Walking with a finger (docs/SPEC.md (M19), M19.8). A thumbstick at the bottom left walks the figure
 * the way it is pushed, relative to the camera as the keys are, and runs when pushed to the edge;
 * the buttons at the bottom right jump, strike and burst. The camera is turned by dragging the
 * scene and brought nearer or further by pinching it (WalkMode.tsx), and a tap on the scene
 * strikes, as a click does. Anything to talk to, enter or pick up has its prompt, which is a button.
 *
 * Every control is a real button or has a name, so a phone's screen reader can find them, and
 * each is at least 56 px, well over the 44 px a thumb needs.
 */

export function TouchControls({ walker, busy, onStrike, burstCost, riding, onRide, onDodge, onGuard, arts, onArt }: {
  walker: Walker;
  busy: boolean;
  onStrike: (burst: boolean) => void;
  burstCost: number;
  /** A roll out of the way (moves.ts). */
  onDodge: () => void;
  /** Returning Mirror's guard, on the sword path: true while the button is held (walker.ts). */
  onGuard?: (up: boolean) => void;
  /** The arts on your belt, by slot (empty slots null), and how soon each can be cast. */
  arts: ({ name: string; wait: number } | null)[];
  onArt: (slot: number) => void;
  /** Whether you are in the saddle; null when there is no beast to ride, and no Ride button. */
  riding: boolean | null;
  onRide: () => void;
}) {
  const jump = () => {
    walker.hold({ ...walker.held, jump: true });
    window.setTimeout(() => walker.hold({ ...walker.held, jump: false }), 150);
  };

  if (busy) return null;
  return (
    <div className="walk-hud walk-touch">
      <MoveStick onHold={(h) => walker.hold(h)} />
      {arts.some((a) => a) && (
        <div className="walk-touch-arts">
          {arts.map((a, i) =>
            a ? (
              <button key={i} className="walk-touch-art" onClick={() => onArt(i)} aria-label={`Cast ${a.name}`} disabled={a.wait > 0}>
                {a.wait > 0 ? Math.ceil(a.wait) : a.name.split(' ')[0]}
              </button>
            ) : null,
          )}
        </div>
      )}
      <div className="walk-touch-buttons">
        {riding !== null && (
          <button className="walk-touch-button" onClick={onRide} aria-pressed={riding}>
            {riding ? 'Get down' : 'Ride'}
          </button>
        )}
        <button className="walk-touch-button" onClick={jump}>
          Jump
        </button>
        <button className="walk-touch-button" onClick={onDodge}>
          Roll
        </button>
        {onGuard && (
          <button
            className="walk-touch-button"
            aria-label="Guard: hold, and raise it as a blow comes to parry"
            onPointerDown={(e) => {
              onGuard(true);
              // Kept while the thumb slides off the button; some browsers refuse, which is fine.
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                /* the guard is already up */
              }
            }}
            onPointerUp={() => onGuard(false)}
            onPointerCancel={() => onGuard(false)}
            onKeyDown={(e) => {
              if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) onGuard(true);
            }}
            onKeyUp={(e) => {
              if (e.key === ' ' || e.key === 'Enter') onGuard(false);
            }}
            onContextMenu={(e) => e.preventDefault()}
          >
            Guard
          </button>
        )}
        <button className="walk-touch-button walk-touch-strike" onClick={() => onStrike(false)}>
          Strike
        </button>
        <button className="walk-touch-button" onClick={() => onStrike(true)} aria-label={`Burst, ${burstCost} qi`}>
          Burst
        </button>
      </div>
    </div>
  );
}
