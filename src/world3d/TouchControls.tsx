import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { Held } from './controller';
import { STICK, stickToHeld } from './touch';
import type { TechniqueRole } from '../data/techniqueRole';
import { cluster, coolingSeconds, type ClusterButton, type ContextOption } from './touchHud';
import type { Walker } from './walker';

const STOP: Held = { forward: 0, right: 0, sprint: false, jump: false };

/**
 * The thumbstick on its own: a push sets which way to walk, a release stops. The walk passes it the
 * walker; the abode's rooms and a town's buildings (RoomMode.tsx, InteriorMode.tsx) their `held`.
 *
 * Whatever takes the thumb away lets go: lifting it, the browser taking the touch (a system gesture),
 * the stick being taken off the screen (a menu opening), the window losing focus, the phone turning.
 * The figure never walks on by itself.
 */
export function MoveStick({ onHold }: { onHold: (h: Held) => void }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const held = useRef<number | null>(null);
  const centre = useRef({ x: 0, y: 0 });
  const hold = useRef(onHold);
  hold.current = onHold;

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
    hold.current(STOP);
  };
  const releaseRef = useRef(release);
  releaseRef.current = release;
  useEffect(() => {
    const away = () => {
      if (held.current !== null) releaseRef.current();
    };
    const hidden = () => {
      if (document.hidden) away();
    };
    window.addEventListener('blur', away);
    window.addEventListener('orientationchange', away);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('blur', away);
      window.removeEventListener('orientationchange', away);
      document.removeEventListener('visibilitychange', hidden);
      // Taken off the screen with a thumb still on it: stop.
      if (held.current !== null) hold.current(STOP);
    };
  }, []);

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
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* followed by its moves on the stick alone */
        }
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
      onPointerCancel={(e) => {
        if (held.current === e.pointerId) release();
      }}
      onLostPointerCapture={(e) => {
        if (held.current === e.pointerId) release();
      }}
    >
      <span className="walk-stick-ring" aria-hidden="true" />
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
 * A button that does what it said when the finger came down on it. Keyed by what it does, so when
 * the cluster changes under a thumb (a fight begins as you reach for Ride) the button under it is a
 * new one, which no press began on: the lift does nothing. A click with no pointer behind it (a key,
 * a screen reader) presses it at once.
 */
function TapButton({ onTap, className, label, children, pressed, describedBy }: {
  onTap: () => void;
  className: string;
  label?: string;
  children: ReactNode;
  pressed?: boolean;
  describedBy?: string;
}) {
  const armed = useRef(false);
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      aria-pressed={pressed}
      aria-describedby={describedBy}
      onPointerDown={() => (armed.current = true)}
      onPointerCancel={() => (armed.current = false)}
      onClick={(e) => {
        if (e.detail !== 0 && !armed.current) return;
        armed.current = false;
        onTap();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/**
 * Held, not tapped (the guard): up while a finger is on it, down the moment that finger lifts,
 * slides off and is taken by the browser, or the button leaves the screen.
 */
function HoldButton({ onHold, className, label, children }: { onHold: (down: boolean) => void; className: string; label: string; children: ReactNode }) {
  const down = useRef(false);
  const hold = useRef(onHold);
  hold.current = onHold;
  const set = (v: boolean) => {
    if (down.current === v) return;
    down.current = v;
    hold.current(v);
  };
  useEffect(
    () => () => {
      if (down.current) hold.current(false);
    },
    [],
  );
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onPointerDown={(e) => {
        set(true);
        // Kept while the thumb slides off the button; some browsers refuse, which is fine.
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* the guard is already up */
        }
      }}
      onPointerUp={() => set(false)}
      onPointerCancel={() => set(false)}
      onLostPointerCapture={() => set(false)}
      onBlur={() => set(false)}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) set(true);
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') set(false);
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** An art on the belt: what the walk knows of it for its slot. */
export interface BeltArt {
  id: string;
  name: string;
  /** Seconds before it can be cast again, and its whole cooldown. */
  wait: number;
  cooldown: number;
  /** Its painted icon, or its element's or its path's; `glyph` stands in for none. */
  icon?: string;
  glyph: string;
  /** Its initials, unique on the belt (touchHud.ts, beltMarks), and what kind of art it is. */
  mark: string;
  role: TechniqueRole;
}

/**
 * What kind of art it is, drawn small in its slot's corner (data/techniqueRole.ts): a slash, three
 * slashes, a burst, a ring, a cracked shield, a drop, rising marks, a shield, a cross. Two arts of
 * one path and one element look alike in their painting; this tells a blow from a guard at a glance.
 */
export function RoleGlyph({ role }: { role: TechniqueRole }) {
  const d: Record<TechniqueRole, ReactNode> = {
    strike: <path d="M3 13 13 3" />,
    flurry: <path d="M2 10 8 4M5 13 11 7M8 15 14 9" />,
    finisher: <path d="M8 1.5v4M8 10.5v4M1.5 8h4M10.5 8h4M3.5 3.5l2.5 2.5M10 10l2.5 2.5M12.5 3.5 10 6M6 10l-2.5 2.5" />,
    control: <><circle cx="8" cy="8" r="5" /><path d="M8 3v10" /></>,
    weaken: <path d="M8 1.5 13.5 4v4c0 3.4-2.4 5.6-5.5 6.5C4.9 13.6 2.5 11.4 2.5 8V4ZM8 4.5 6.5 8 9.5 9 8 12" />,
    affliction: <path d="M8 2c2.6 3.4 4 5.6 4 7.5a4 4 0 0 1-8 0C4 7.6 5.4 5.4 8 2Z" />,
    stance: <path d="M3 9.5 8 5l5 4.5M3 14 8 9.5l5 4.5" />,
    guard: <path d="M8 1.5 13.5 4v4c0 3.4-2.4 5.6-5.5 6.5C4.9 13.6 2.5 11.4 2.5 8V4Z" />,
    mend: <path d="M8 3v10M3 8h10" />,
  };
  return (
    <svg className="walk-belt-role" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {d[role]}
      </g>
    </svg>
  );
}

/** How long a finger rests on an art before its name is shown instead of it being cast. */
const INSPECT_MS = 420;

/**
 * The four places of the belt, in their order, empty ones kept so an art never moves when another
 * is put on or taken off. A tap casts; a finger resting on one shows its whole name and casts
 * nothing. A cooling art shows its seconds over a shade that drains as it readies.
 */
function Belt({ arts, onArt }: { arts: (BeltArt | null)[]; onArt: (slot: number) => void }) {
  const [shown, setShown] = useState<number | null>(null);
  const timer = useRef(0);
  const inspected = useRef(false);
  const armed = useRef<number | null>(null);
  const nameId = useId();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (shown === null) return;
    const t = window.setTimeout(() => setShown(null), 2600);
    return () => window.clearTimeout(t);
  }, [shown]);
  const art = shown !== null ? arts[shown] : null;
  return (
    <div className="walk-belt" role="group" aria-label="Arts on your belt">
      {arts.map((a, i) => {
        if (!a) return <span key={`empty${i}`} className="walk-belt-slot walk-belt-empty" aria-hidden="true" />;
        const cooling = a.wait > 0;
        const secs = coolingSeconds(a.wait);
        return (
          <button
            key={a.id}
            type="button"
            className={`walk-belt-slot ${cooling ? 'cooling' : ''}`}
            aria-label={cooling ? `${a.name}, ready in ${secs} seconds` : `Cast ${a.name}`}
            aria-disabled={cooling || undefined}
            aria-describedby={shown === i ? nameId : undefined}
            style={{ ['--cool' as string]: cooling ? Math.min(1, a.wait / Math.max(0.1, a.cooldown)) : 0 }}
            onPointerDown={() => {
              armed.current = i;
              inspected.current = false;
              window.clearTimeout(timer.current);
              timer.current = window.setTimeout(() => {
                inspected.current = true;
                setShown(i);
              }, INSPECT_MS);
            }}
            onPointerUp={() => window.clearTimeout(timer.current)}
            onPointerCancel={() => {
              window.clearTimeout(timer.current);
              armed.current = null;
            }}
            onPointerLeave={() => window.clearTimeout(timer.current)}
            onClick={(e) => {
              const fromPointer = e.detail !== 0;
              const ok = !fromPointer || (armed.current === i && !inspected.current);
              armed.current = null;
              inspected.current = false;
              if (!ok) return;
              // A cooling art tapped says its name and its wait, rather than nothing.
              if (cooling) setShown(i);
              onArt(i);
            }}
            onContextMenu={(e) => e.preventDefault()}
          >
            {a.icon ? <img src={a.icon} alt="" className="walk-belt-icon" draggable={false} /> : <span className="walk-belt-glyph" aria-hidden="true">{a.glyph}</span>}
            <RoleGlyph role={a.role} />
            <span className="walk-belt-initials" aria-hidden="true">{a.mark}</span>
            <span className="walk-belt-key" aria-hidden="true">{i + 1}</span>
            {cooling && (
              <span className="walk-belt-cool" aria-hidden="true">
                {secs}
              </span>
            )}
          </button>
        );
      })}
      <p id={nameId} className="walk-belt-name" role="status">
        {art ? (art.wait > 0 ? `${art.name} · ready in ${coolingSeconds(art.wait)}s` : art.name) : ''}
      </p>
    </div>
  );
}

/**
 * The one contextual button beside Strike: the thing to do where you stand (talk, go in, gather,
 * ride), its target named under it. With more than one thing in reach, a small button on its corner
 * lists them all by their full names, to choose which.
 */
function ContextButton({ options }: { options: ContextOption[] }) {
  const [choosing, setChoosing] = useState(false);
  const listId = useId();
  const first = options[0];
  const keys = options.map((o) => o.key).join('|');
  // A list of what was in reach is shut once that changes, rather than offer what has gone.
  useEffect(() => setChoosing(false), [keys]);
  return (
    <div className="walk-context">
      <TapButton key={first.key} className="walk-touch-button walk-context-main" label={first.label} onTap={first.run}>
        <span className="walk-context-verb">{first.verb}</span>
      </TapButton>
      {first.target && (
        <span className="walk-context-target" aria-hidden="true">
          {first.target.replace(/^./, (c) => c.toUpperCase())}
        </span>
      )}
      {options.length > 1 && (
        <button
          type="button"
          className="walk-context-more"
          aria-label={`Choose what to use: ${options.length} things in reach`}
          aria-expanded={choosing}
          aria-controls={listId}
          onClick={() => setChoosing((c) => !c)}
        >
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d="M2 7.5 6 3.5 10 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span aria-hidden="true">{options.length}</span>
        </button>
      )}
      {choosing && options.length > 1 && (
        <ul id={listId} className="walk-context-list">
          {options.map((o) => (
            <li key={o.key}>
              <TapButton
                className="walk-context-choice"
                onTap={() => {
                  setChoosing(false);
                  o.run();
                }}
              >
                {o.label}
              </TapButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Walking with a finger (docs/SPEC.md (M19), M19.8): the stick bottom left, and bottom right one
 * cluster under the thumb, the belt of arts just above it. Strike is always the big button in the
 * corner and Jump the one above it; beside Strike is the thing to do where you stand, or in a fight
 * Roll, with Burst (and Guard, on the sword path) above (touchHud.ts, cluster). The camera is turned
 * by dragging the scene and pinched nearer or further (WalkMode.tsx), and a tap on the scene
 * strikes, as a click does; the gaps between the buttons are the scene's, for that.
 *
 * Every control is a real button with its whole name, so a phone's screen reader can find them, and
 * each is at least 44 px.
 */
export function TouchControls({ walker, busy, fighting, onStrike, burstCost, onDodge, onGuard, arts, onArt, options }: {
  walker: Walker;
  busy: boolean;
  /** In a fight (touchHud.ts, inFight): Roll and Burst in place of the contextual button. */
  fighting: boolean;
  onStrike: (burst: boolean) => void;
  burstCost: number;
  /** A roll out of the way (moves.ts). */
  onDodge: () => void;
  /** Returning Mirror's guard, on the sword path: true while the button is held (walker.ts). */
  onGuard?: (up: boolean) => void;
  /** The arts on your belt, by slot (empty slots null). */
  arts: (BeltArt | null)[];
  onArt: (slot: number) => void;
  /** What there is to do where you stand, the likeliest first (talk, go in, gather, ride). */
  options: ContextOption[];
}) {
  const jumpTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(jumpTimer.current), []);
  const jump = () => {
    walker.hold({ ...walker.held, jump: true });
    window.clearTimeout(jumpTimer.current);
    jumpTimer.current = window.setTimeout(() => walker.hold({ ...walker.held, jump: false }), 150);
  };

  if (busy) return null;
  const buttons = cluster(fighting, { guard: !!onGuard, context: options.length > 0 });
  const draw = (b: ClusterButton) => {
    const at = `walk-at-${b.slot}`;
    switch (b.action) {
      case 'strike':
        return (
          <TapButton key="strike" className={`walk-touch-button walk-touch-strike ${at}`} onTap={() => onStrike(false)}>
            Strike
          </TapButton>
        );
      case 'jump':
        return (
          <TapButton key="jump" className={`walk-touch-button ${at}`} onTap={jump}>
            Jump
          </TapButton>
        );
      case 'roll':
        return (
          <TapButton key="roll" className={`walk-touch-button ${at}`} onTap={onDodge}>
            Roll
          </TapButton>
        );
      case 'burst':
        return (
          <TapButton key="burst" className={`walk-touch-button ${at}`} label={`Burst, ${burstCost} qi`} onTap={() => onStrike(true)}>
            Burst
          </TapButton>
        );
      case 'guard':
        return (
          <HoldButton key="guard" className={`walk-touch-button ${at}`} label="Guard: hold, and raise it as a blow comes to parry" onHold={(d) => onGuard?.(d)}>
            Guard
          </HoldButton>
        );
      case 'context':
        return (
          <div key="context" className={at}>
            <ContextButton options={options} />
          </div>
        );
    }
  };
  return (
    <div className="walk-hud walk-touch">
      <MoveStick onHold={(h) => walker.hold(h)} />
      <div className={`walk-actions ${fighting ? 'fighting' : ''}`}>
        {arts.some((a) => a) && <Belt arts={arts} onArt={onArt} />}
        {buttons.map(draw)}
      </div>
    </div>
  );
}
