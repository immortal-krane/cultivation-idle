import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { INTERIORS, type InteriorKind } from '../data/interiors';
import { useSettings } from '../platform/settings';
import { useGame } from '../ui/useGame';
import type { Held } from './controller';
import type { Npc } from './people';
import type { Resident } from './residents';
import { RoomScene, type RoomColours } from './RoomMode';
import { useRoomKeys } from './roomKeys';
import { RoomTouch } from './TouchControls';
import { useFingers } from './pointer';
import { NoWebgl, WebglGuard } from './WebglGuard';
import './walk.css';
import { CloseMark } from '../ui/CloseMark';

/**
 * Inside a building you walk up to (data/interiors.ts): the cave abode's rooms (RoomMode.tsx)
 * furnished as a town's teahouse, restaurant or auction house, or a sect's main hall. The keeper
 * (the sect's head, in a hall) is behind the counter and a few people are in, at the tables, the
 * rows or along the walls; what the venue sells or the sect offers opens from the keeper
 * (`onServe`), and the door is the way back out.
 */

/** What you ask the keeper for: the venue's own panel, or the sect's. */
const SERVE: Record<InteriorKind, string> = {
  restaurant: 'See the menu',
  teahouse: 'Order tea',
  auction: 'See the lots',
  sectHall: 'Speak for the sect',
};

const NOTHING = () => {};

export default function InteriorMode({ venue, title, town, keeper, folk, colours, serveLabel, onServe, onLeave }: {
  venue: InteriorKind;
  /** "Willow Gate Teahouse". */
  title: string;
  town: string;
  /** The venue's keeper, as they stand at its door outside (people.ts). */
  keeper: Npc | undefined;
  /** A few of the town's people, in here too, each to the seat of the same place (a gap leaves its seat empty). */
  folk: (Npc | null)[];
  /** A sect's hall in the sect's colours. */
  colours?: RoomColours;
  /** What the way to the venue's business is called, if not its usual (your own sect's hall). */
  serveLabel?: string;
  onServe: () => void;
  onLeave: () => void;
}) {
  const game = useGame();
  const s = game.state;
  const settings = useSettings();
  const titleId = useId();
  const stage = useRef<HTMLDivElement>(null);
  const held = useRef<Held>({ forward: 0, right: 0, sprint: false, jump: false });
  const [talking, setTalking] = useState<string | null>(null);
  const touch = useFingers();
  const room = INTERIORS[venue];
  const residents = useMemo<Resident[]>(
    () => [
      ...(keeper ? [{ key: 'keeper', kind: 'townsfolk' as const, name: keeper.name, look: keeper.look, model: keeper.model, stay: room.keeper, lines: keeper.lines }] : []),
      ...folk.flatMap((n, i) => (n ? [{ key: `folk:${n.id}`, kind: 'townsfolk' as const, name: n.name, look: n.look, model: n.model, castId: n.castId, stay: room.seats?.[i], lines: n.lines }] : [])),
    ],
    [keeper, folk, room],
  );
  const who = residents.find((r) => r.key === talking) ?? null;

  // Escape closes a card first, then takes you back out to the street.
  const talkingRef = useRef<string | null>(null);
  useEffect(() => {
    talkingRef.current = talking;
  }, [talking]);
  const escape = useCallback(() => {
    if (talkingRef.current) setTalking(null);
    else onLeave();
  }, [onLeave, setTalking]);
  useRoomKeys(held, escape);
  useEffect(() => stage.current?.focus(), []);

  return createPortal(
    <div className={`walk-mode room-mode ${touch ? 'room-fingers' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div ref={stage} className="walk-stage" tabIndex={0} role="application" aria-label={`${title}. Walk with W A S D or the arrows.`}>
        <WebglGuard fallback={<NoWebgl />}>
        <Canvas camera={{ fov: 40, near: 0.1, far: 200 }} dpr={[1, 1.5]}>
          <RoomScene
            room={`interior:${venue}`}
            sky={null}
            garden={false}
            colours={colours}
            pieces={room.pieces}
            residents={residents}
            fields={[]}
            trophies={[]}
            talking={talking}
            onTalk={setTalking}
            held={held}
            gender={s.player.gender === 'female' ? 'female' : 'male'}
            still={settings.reducedMotion}
            arranging={false}
            holding={null}
            onPick={NOTHING}
            onDrop={NOTHING}
          />
        </Canvas>
        </WebglGuard>
      </div>
      <header className="walk-hud walk-top">
        <div className="walk-where">
          <h2 id={titleId}>{title}</h2>
          <div className="walk-region">{town}</div>
        </div>
        <button type="button" className="walk-leave" onClick={onServe}>
          {(serveLabel ?? SERVE[venue])}
        </button>
        <button type="button" className="walk-leave" onClick={onLeave}>
          Leave <kbd>Esc</kbd>
        </button>
      </header>
      {touch && <RoomTouch held={held} />}
      {who ? (
        <TownsfolkCard key={who.key} who={who} serve={who.key === 'keeper' ? (serveLabel ?? SERVE[venue]) : null} onServe={onServe} onClose={() => setTalking(null)} />
      ) : (
        <aside className="walk-hud walk-help">
          <span>
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd> or arrows to walk · click somebody to talk
          </span>
        </aside>
      )}
    </div>,
    document.body,
  );
}

/** Somebody in the building you have stopped to talk to: their name, a line of theirs, and the keeper's wares. */
function TownsfolkCard({ who, serve, onServe, onClose }: { who: Resident; serve: string | null; onServe: () => void; onClose: () => void }) {
  const [line] = useState(() => (who.lines?.length ? who.lines[Math.floor(Math.random() * who.lines.length)] : null));
  return (
    <aside className="walk-hud room-card" aria-label={`Talking to ${who.name}`}>
      <button type="button" className="small room-card-close" aria-label="Close" onClick={onClose}>
        <CloseMark />
      </button>
      <strong>{who.name}</strong>
      {line && <span className="text-sm">{line}</span>}
      {serve && (
        <button type="button" className="small primary" onClick={onServe}>
          {serve}
        </button>
      )}
    </aside>
  );
}
