import { advance, Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ageText, lessonBlocker } from '../engine/systems/clan';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { loadGltf } from './gltf';
import { BEAST_BY_ID } from '../data/beasts';
import { CROP_BY_ID } from '../data/farming';
import { SKILL_ACTIONS } from '../data/skills';
import { COMPANION_BY_ID } from '../data/companions';
import { PlotCard } from '../ui/pages/ArtisanPanels';
import { DECOR, fieldPlots, FURNITURE, OWN_PER_ROOM, ROOM_D, ROOM_ENTRY, ROOM_W, roomName, roomSolids, roomsOpen, standBlocker, WALL_H, type FurnitureKind, type Furnishing, type RoomKey } from '../data/abodeRooms';
import { furnitureModifierSources, LAYOUTS_MAX, layoutMissing, moveBlocker, placeBlocker, roomCutOff, roomLayouts, roomPieces } from '../engine/systems/furniture';
import { beastLevel, companionSlotCount, findBeast } from '../engine/systems/beasts';
import { affinity, timeCheck } from '../engine/systems/companions';
import { growthTarget, isPlotReady, plotCount } from '../engine/systems/farming';
import { batchInHand, byHandBatch, byHandProgress, HAND_DOUBLE_MAX, HAND_QUALITY_MAX, handBlocker } from '../engine/systems/handcraft';
import { handTarget } from '../engine/systems/craftStakes'; // the Foundations audit, 8 Dec 2026
import { isQualitySkill } from '../engine/systems/crafting';
import { showTab } from '../ui/chosenTab';
import { useScrollCue } from '../ui/useScrollCue';
import { itemCount } from '../engine/systems/inventory';
import { canPerform, skillLevel } from '../engine/systems/skills';
import { MASTERPIECE_LEVEL, masterpieceNeeds, pillStormChance, pillStormGift, PUSH_BURST, PUSH_QUALITY, pushBlocker } from '../engine/systems/fineCraft';
import { ITEMS } from '../data/items';
import { pct } from '../ui/format';
import { currentMaster, guidanceReady, timeBlocker } from '../engine/systems/lineage';
import { useSettings } from '../platform/settings';
import { canvasShadows, useShadows } from './sunShadows';
import { ConfirmButton, ModifierList } from '../ui/components';
import { useGame } from '../ui/useGame';
import { angleDelta, step, type Ground, type Held, type Mover } from './controller';
import { useRoomKeys } from './roomKeys';
import { RoomTouch } from './TouchControls';
import { useFingers } from './pointer';
import { GateShaders } from './GateShaders';
import { InkPass } from './InkPass';
import type { FigureWalker } from './walker';
import { startPlay, type HandPlay } from './handGames';
import { HandWork, StationFx } from './HandWork';
import { HAND_WORDS, STATION_OF, stationView, type HandSkill } from './handStations';
import { cropIconTexture, portraitTexture } from './portraits';
import { FRAME, standTreasures, TROPHY_SLOTS, trophiesOf } from './trophies';
import { treasureDef } from '../engine/systems/treasures';
import { ELEMENT_INFO } from '../data/roots';
import type { TreasureInstance } from '../engine/state';
import { NO_INK_LAYER } from './InkPass';
import { toonRamp } from './toon';
import { BeastFollower, PersonFollower } from './FollowersScene';
import type { Follower } from './followers';
import { firstSpot, freeAt, residentsOf, residentSolids, wanderStep, type Resident, type Wander } from './residents';
import { PlayerFigure } from './WalkScene';
import { figureAtRest } from './swordPlay';
import './walk.css';
import { NoWebgl, WebglGuard } from './WebglGuard';
import { windowView, type Weather, type WindowView } from './windowView';
import { calendar } from '../engine/systems/time';
import { CloseMark } from '../ui/CloseMark';
import { SEASON_HAND_NOTE } from '../ui/seasonHand';

/**
 * The cave abode, room by room (data/abodeRooms.ts): a room you have built, drawn in 3D and seen
 * from above at an angle, with your figure to walk about in it, the rooms to switch between, and
 * the furniture to arrange (engine/systems/furniture.ts). The walk's own light, ink and figure, in
 * a space small enough to take in at a glance.
 */

/** A piece in your hands while arranging: one from the Storage Ring, or one picked up off the floor. */
type Holding = { kind: FurnitureKind; itemId?: string; index?: number; rot: number };

/** Where a held piece goes down: on a quarter-metre grid, so a room lines up. */
const snap = (v: number) => Math.round(v * 4) / 4;

export default function RoomMode({ onLeave }: { onLeave: () => void }) {
  const game = useGame();
  const s = game.state;
  const cal = calendar(s);
  const settings = useSettings();
  const rooms = roomsOpen(s.abode.rooms);
  const [room, setRoom] = useState<RoomKey>('hall');
  const [arranging, setArranging] = useState(false);
  const [holding, setHolding] = useState<Holding | null>(null);
  // Where a held piece would go down: shown before it is set down, chosen by pointing (a mouse) or
  // by a tap (a finger, which sets nothing down until Place here), or in front of you (the keys).
  const [aim, setAim] = useState<{ x: number; z: number } | null>(null);
  // Where you stand, moved each frame by the scene: a piece must not go down on you or shut you in.
  const me = useRef<Mover>({ x: ROOM_ENTRY.x, y: 0, z: ROOM_ENTRY.z, vx: 0, vy: 0, vz: 0, facing: 0, grounded: true });
  const [layoutName, setLayoutName] = useState('');
  // The list beside the room while arranging; folded away, the whole room shows (on a phone, most of it is under the list).
  const [listOpen, setListOpen] = useState(true);
  // Whoever you have stopped to talk to, by their key (residents.ts), while their card is open.
  const [talking, setTalking] = useState<string | null>(null);
  // The station you are working at by hand, by its piece in the room, and the game under way there
  // (HandWork.tsx): the fire under the cauldron, the blade on the anvil, the brush on the talisman...
  const [working, setWorking] = useState<number | null>(null);
  const play = useRef<HandPlay | null>(null);
  const [handSaid, setHandSaid] = useState<string | null>(null);
  // The recipe the game under way starts by hand beside your main work, or null when it tends the main work's batch.
  const starting = useRef<string | null>(null);
  const titleId = useId();
  const stage = useRef<HTMLDivElement>(null);
  const held = useRef<Held>({ forward: 0, right: 0, sprint: false, jump: false });
  // A finger: the stick, as on the walk (TouchControls.tsx).
  const touch = useFingers();
  const pieces = roomPieces(s, room);
  const residents = residentsOf(s, room);
  const talkingTo = residents.find((r) => r.key === talking) ?? null;
  // A station you are looking at (the cauldron), by its piece in the room.
  const stationAt = talking?.startsWith('station:') ? Number(talking.slice(8)) : null;
  const stationSkill = stationAt !== null ? STATION_OF[pieces[stationAt]?.kind] : undefined;
  const workSkill = working !== null ? STATION_OF[pieces[working]?.kind] : undefined;
  // The bosses you have slain, hung in the hall, and the one you are looking at.
  const trophies = room === 'hall' ? trophiesOf(s) : [];
  const trophyAt = talking?.startsWith('trophy:') ? (trophies.find((t) => t.boss.id === talking.slice(7)) ?? null) : null;
  const onStands = standTreasures(s, room);
  const treasureAt = talking?.startsWith('treasure:') ? (onStands.find((t) => `treasure:${t.uid}` === talking) ?? null) : null;
  // A field you are looking at in the herb garden, by its plot.
  const lookingAt = talking?.startsWith('field:') ? Number(talking.slice(6)) : null;
  const open = plotCount(s);
  const fields: FieldView[] = s.farming.plots.map((plot, i) => {
    const crop = plot.crop ? CROP_BY_ID[plot.crop] : undefined;
    return { open: i < open, crop: crop ? { id: crop.id, icon: crop.icon } : null, grown: crop ? Math.min(1, plot.growthSec / growthTarget(crop)) : 0, ripe: isPlotReady(s, i) };
  });
  const owned = DECOR.filter((d) => itemCount(s, d.itemId) > 0);
  const gives = furnitureModifierSources(s);
  const layouts = roomLayouts(s, room);
  const changed = !!s.abode.placed?.[room];

  const turn = useCallback(() => setHolding((h) => (h ? { ...h, rot: (h.rot + Math.PI / 2) % (Math.PI * 2) } : h)), []);
  /** Lets go of what you hold. Nothing has moved until it is set down, so the piece is where it was. */
  const letGo = useCallback(() => {
    setHolding(null);
    setAim(null);
  }, []);
  const putAway = () => {
    if (holding?.index !== undefined) game.storeFurniture(room, holding.index);
    letGo();
  };
  const pickUp = (index: number) => {
    const p = pieces[index];
    setHolding({ kind: p.kind, index, rot: p.rot });
    // Shown where it stands, so the preview is there at once and Place here alone would only turn it.
    setAim({ x: p.x, z: p.z });
  };
  const standing = () => ({ x: me.current.x, z: me.current.z });
  /** Why the held piece cannot go down at `at`, or null: the same rule that sets it down (furniture.ts). */
  const whyNot = (at: { x: number; z: number } | null): string | null => {
    if (!holding || !at) return null;
    return holding.index !== undefined ? moveBlocker(s, room, holding.index, at.x, at.z, holding.rot, standing()) : placeBlocker(s, room, holding.itemId!, at.x, at.z, holding.rot, standing());
  };
  const blocked = whyNot(aim);
  // A room walled in before the way through was checked (an older version): it says what it cuts off.
  const cut = roomCutOff(s, room);
  /** The floor a step and a bit in front of you, on the grid: for the keys, which cannot point. */
  const inFront = () => {
    const m = me.current;
    setAim({ x: snap(m.x + Math.sin(m.facing) * 1.4), z: snap(m.z + Math.cos(m.facing) * 1.4) });
  };

  // What is in your hands, for the keys below (Escape and R mean something else while it is).
  const holdingRef = useRef<Holding | null>(null);
  const talkingRef = useRef<string | null>(null);
  useEffect(() => {
    holdingRef.current = holding;
    talkingRef.current = talking;
  }, [holding, talking]);

  useEffect(() => stage.current?.focus(), [room]);
  // On a phone the rooms are one row that slides sideways: the one you are in is brought into view.
  const tabs = useScrollCue<HTMLElement>();
  useEffect(() => {
    const on = tabs.current?.querySelector('[aria-pressed="true"]');
    if (on) showTab(on);
  }, [room, tabs]);
  // A piece in your hands goes back where it was, and a card closes, before Escape leaves the room;
  // R turns what you hold.
  const workingRef = useRef<number | null>(null);
  useEffect(() => {
    workingRef.current = working;
  }, [working]);
  const escape = useCallback(() => {
    if (workingRef.current !== null) setWorking(null);
    else if (holdingRef.current) letGo();
    else if (talkingRef.current) setTalking(null);
    else onLeave();
  }, [onLeave, letGo, setTalking, setWorking]);
  const other = useCallback(
    (code: string) => {
      if (code !== 'KeyR' || !holdingRef.current) return false;
      turn();
      return true;
    },
    [turn],
  );
  useRoomKeys(held, escape, other);

  /** Sets the held piece down at (x, z), if it may stand there; it stays in your hands if not, and the bar says why. */
  const drop = (x: number, z: number) => {
    if (!holding) return;
    setAim({ x, z });
    if (whyNot({ x, z })) return;
    const ok = holding.index !== undefined ? game.moveFurniture(room, holding.index, x, z, holding.rot, standing()) : game.placeFurniture(room, holding.itemId!, x, z, holding.rot, standing());
    if (ok) letGo();
  };

  return createPortal(
    <div className={`walk-mode room-mode ${touch ? 'room-fingers' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div ref={stage} className="walk-stage" tabIndex={0} role="application" aria-label={`${roomName(room)}, in your cave abode. Walk with W A S D or the arrows.`}>
        <WebglGuard fallback={<NoWebgl />}>
        <Canvas camera={{ fov: 40, near: 0.1, far: 200 }} dpr={[1, 1.5]} shadows={canvasShadows(!settings.lightWalk)}>
          {/* Keyed by the room, so stepping into another starts you at its door. */}
          <RoomScene
            key={room}
            room={room}
            sky={room === 'hall' || room === 'meditation' ? windowView(cal.hour, cal.season, s.player.realm) : null}
            garden={room === 'herbGarden'}
            pieces={pieces}
            residents={residents}
            fields={fields}
            trophies={trophies}
            onStands={onStands}
            focus={working}
            play={play}
            talking={arranging ? null : talking}
            onTalk={arranging ? undefined : setTalking}
            held={held}
            gender={s.player.gender === 'female' ? 'female' : 'male'}
            still={settings.reducedMotion}
            arranging={arranging}
            holding={holding}
            aim={aim}
            fits={!blocked}
            me={me}
            onAim={setAim}
            onPick={pickUp}
            onDrop={drop}
          />
        </Canvas>
        </WebglGuard>
      </div>
      <header className="walk-hud walk-top">
        <div className="walk-where">
          <h2 id={titleId}>{roomName(room)}</h2>
          <div className="walk-region">Your cave abode</div>
        </div>
        <button
          type="button"
          className={`walk-leave ${arranging ? 'active' : ''}`}
          aria-pressed={arranging}
          onClick={() => {
            setArranging((a) => !a);
            letGo();
            setTalking(null);
          }}
        >
          {arranging ? 'Done arranging' : 'Arrange'}
        </button>
        <button type="button" className="walk-leave" onClick={onLeave}>
          Leave <kbd>Esc</kbd>
        </button>
      </header>
      {rooms.length > 1 && (
        <nav ref={tabs} className="walk-hud room-tabs" aria-label="Rooms">
          {rooms.map((r) => (
            <button
              key={r}
              type="button"
              className={r === room ? 'active' : ''}
              aria-pressed={r === room}
              onClick={() => {
                setRoom(r);
                letGo();
                setTalking(null);
              }}
            >
              {roomName(r)}
            </button>
          ))}
        </nav>
      )}
      {cut.length > 0 && !holding && (
        <aside className="walk-hud room-blocked" aria-label="The way is blocked">
          <span className="text-sm" role="status">
            You cannot walk to the {cut.map((n) => n.toLowerCase()).join(', ')} from the doorway: furniture stands in the way.
          </span>
          <ConfirmButton className="small primary" question={`Open the way through ${roomName(room)}? As few of your own pieces as will do go back to your Storage Ring; nothing is lost.`} confirm="Clear the way" onConfirm={() => game.clearTheWay(room)}>
            Clear the way
          </ConfirmButton>
        </aside>
      )}
      {arranging && holding && (
        <aside className="walk-hud room-hold" aria-label={`Holding the ${FURNITURE[holding.kind].name.toLowerCase()}`}>
          <strong>{FURNITURE[holding.kind].name}</strong>
          <span className={`text-sm ${blocked ? 'warning-text' : ''}`} role="status" aria-live="polite">
            {!aim
              ? touch
                ? 'Tap the floor where it should stand.'
                : 'Point at the floor where it should stand, or put it in front of you.'
              : blocked
                ? `It cannot stand there. ${blocked}`
                : touch
                  ? 'It can stand there. Place it, or tap somewhere else.'
                  : 'It can stand there. Click to set it down.'}
          </span>
          <div className="room-hold-buttons">
            <button type="button" onClick={turn}>
              Turn <kbd>R</kbd>
            </button>
            {!touch && (
              <button type="button" onClick={inFront}>
                In front of me
              </button>
            )}
            <button type="button" className="primary" disabled={!aim || !!blocked} onClick={() => aim && drop(aim.x, aim.z)}>
              Place here
            </button>
            {holding.index !== undefined && pieces[holding.index]?.own && (
              <button type="button" onClick={putAway}>
                Put away
              </button>
            )}
            <button type="button" onClick={letGo}>
              Cancel <kbd>Esc</kbd>
            </button>
          </div>
        </aside>
      )}
      {arranging && !holding && (
        <aside className={`walk-hud room-arrange ${listOpen ? '' : 'folded'}`} aria-label="Arranging the room">
          <div className="room-arrange-top">
            <span className="text-sm">{touch ? 'Tap a piece to pick it up, or place one of your own.' : 'Click a piece to pick it up, or place one of your own.'}</span>
            <button type="button" className="small" aria-expanded={listOpen} onClick={() => setListOpen((o) => !o)}>
              {listOpen ? 'Hide the list' : 'Your furniture'}
            </button>
          </div>
          {listOpen && (
          <>
          <h3>Your furniture</h3>
          {/* How many of your own the room takes, and how many stand in it (Adorian, 2026-11-30). */}
          <span className="text-sm">
            This room holds {OWN_PER_ROOM} pieces of your own: {pieces.filter((p) => p.own).length} placed.
          </span>
          {owned.length ? (
            <ul className="room-owned">
              {owned.map((d) => (
                <li key={d.itemId}>
                  <span>
                    {d.icon} {FURNITURE[d.kind].name} ×{itemCount(s, d.itemId).toLocaleString()}
                  </span>
                  <button type="button" className="small" onClick={() => setHolding({ kind: d.kind, itemId: d.itemId, rot: 0 })}>
                    Place
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-sm">None in your Storage Ring. Town markets sell furniture; the finer pieces only in the bigger towns.</span>
          )}
          <h3>What it gives</h3>
          {gives.length ? (
            <ul className="room-gives">
              {gives.map((g) => (
                <li key={g.source}>
                  <span>{g.source}</span>
                  <ModifierList modifiers={g.modifiers} />
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-sm">Each kind of furniture of your own gives a small bonus wherever it stands, and some give more set side by side.</span>
          )}
          <h3>Layouts</h3>
          <span className="text-sm">Keep how this room is arranged, and set it out that way again in one press. Up to {LAYOUTS_MAX} for each room.</span>
          {layouts.length > 0 && (
            <ul className="room-layouts">
              {layouts.map((l, i) => {
                const missing = layoutMissing(s, room, i);
                return (
                  <li key={i}>
                    <strong>{l.name}</strong>
                    {missing.length > 0 && <span className="warning-text text-xs">You no longer have: {missing.join(', ')}</span>}
                    <div className="row wrap">
                      <button type="button" className="small primary" disabled={!!holding} onClick={() => game.setOutRoomLayout(room, i)}>
                        Set it out
                      </button>
                      <ConfirmButton className="small" disabled={!!holding} question={`Keep the room as it stands now as "${l.name}"? How "${l.name}" was set out before is forgotten.`} confirm="Keep it" onConfirm={() => game.saveRoomLayout(room, i, l.name)}>
                        Keep it as it is now
                      </ConfirmButton>
                      <ConfirmButton className="small" disabled={!!holding} question={`Forget the layout "${l.name}"? The furniture stays where it stands.`} confirm="Forget it" onConfirm={() => game.deleteRoomLayout(room, i)}>
                        Forget
                      </ConfirmButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {layouts.length < LAYOUTS_MAX && (
            <div className="row wrap">
              <input aria-label="Name for a new layout" placeholder={`Layout ${layouts.length + 1}`} maxLength={24} value={layoutName} onChange={(e) => setLayoutName(e.target.value)} />
              <button
                type="button"
                className="small"
                disabled={!!holding}
                onClick={() => {
                  game.saveRoomLayout(room, layouts.length, layoutName);
                  setLayoutName('');
                }}
              >
                Keep this layout
              </button>
            </div>
          )}
          {changed && (
            <ConfirmButton className="small" disabled={!!holding} question={`Put ${roomName(room)} back as it was built? Your own furniture goes back to your Storage Ring.`} confirm="Put it back" onConfirm={() => game.resetRoom(room)}>
              Put the room back as built
            </ConfirmButton>
          )}
          </>
          )}
        </aside>
      )}
      {!arranging && talkingTo && <ResidentCard key={talkingTo.key} who={talkingTo} onClose={() => setTalking(null)} />}
      {!arranging && trophyAt && (
        <aside className="walk-hud room-card" aria-label={trophyAt.boss.name}>
          <button type="button" className="small room-card-close" aria-label="Close" onClick={() => setTalking(null)}>
            <CloseMark />
          </button>
          <strong>
            {trophyAt.boss.icon} {trophyAt.boss.name}
          </strong>
          <span className="text-xs">Slain {trophyAt.slain === 1 ? 'once' : trophyAt.slain === 2 ? 'twice' : `${trophyAt.slain.toLocaleString()} times`}</span>
          {/* Every trophy is a boss: the description's own "Boss." says nothing here. */}
          <span className="text-sm">{trophyAt.boss.description.replace(/^Boss\.\s*/, '')}</span>
        </aside>
      )}
      {!arranging && treasureAt && (
        <aside className="walk-hud room-card" aria-label={treasureDef(treasureAt).name}>
          <button type="button" className="small room-card-close" aria-label="Close" onClick={() => setTalking(null)}>
            <CloseMark />
          </button>
          <strong>
            {treasureDef(treasureAt).icon} {treasureDef(treasureAt).name}
          </strong>
          <span className="text-xs">
            {ELEMENT_INFO[treasureDef(treasureAt).element].name}
            {treasureDef(treasureAt).rank ? ` · rank ${treasureDef(treasureAt).rank}` : ''}
            {s.treasures.attuned.includes(treasureAt.uid) ? ' · attuned' : ''}
          </span>
          <span className="text-sm">{treasureDef(treasureAt).description}</span>
        </aside>
      )}
      {!arranging && lookingAt !== null && (
        <aside className="walk-hud room-card room-field" aria-label={`Spirit field ${lookingAt + 1}`}>
          <button type="button" className="small room-card-close" aria-label="Close" onClick={() => setTalking(null)}>
            <CloseMark />
          </button>
          <PlotCard index={lookingAt} />
        </aside>
      )}
      {!arranging && stationAt !== null && stationSkill && working === null && (
        <StationCard
          key={stationAt}
          name={FURNITURE[pieces[stationAt].kind].name}
          skill={stationSkill}
          said={handSaid}
          onTend={() => {
            setHandSaid(null);
            starting.current = null;
            play.current = startPlay(stationSkill);
            setWorking(stationAt);
          }}
          onStart={(actionId) => {
            setHandSaid(null);
            starting.current = actionId;
            play.current = startPlay(stationSkill);
            setWorking(stationAt);
          }}
          onClose={() => setTalking(null)}
        />
      )}
      {/* A pill's own tribulation (systems/fineCraft.ts), at the end of the batch that called it: with no card open, it has the room's card. */}
      {!arranging && !talking && working === null && s.crafting.pillStorm && <PillStormCard />}
      {working !== null && workSkill && (
        (() => {
          const done = (score: number) => {
            if (starting.current) game.startByHand(starting.current, score);
            else game.tendByHand(workSkill, score);
            starting.current = null;
            setHandSaid(game.state.log.at(-1)?.text ?? null);
            setWorking(null);
          };
          return <HandWork play={play} note={s.legacy.seasonal ? SEASON_HAND_NOTE : undefined} onDone={done} onCancel={() => setWorking(null)} />;
        })()
      )}
      {/* Put away while arranging, so a thumb placing a piece cannot walk you off as well (and the list has the bottom). */}
      {touch && <RoomTouch held={held} hidden={working !== null || arranging} />}
      {!arranging && !talking && working === null && !s.crafting.pillStorm && (
        <aside className="walk-hud walk-help">
          <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows to walk · <kbd>Shift</kbd> to run</span>
          {rooms.length === 1 && <span>Build rooms on the Cave Abode page and they open here.</span>}
        </aside>
      )}
    </div>,
    document.body,
  );
}

export function RoomScene({ room, sky, garden, colours, pieces, residents, fields, trophies, onStands = [], focus = null, play, talking, onTalk, held, gender, still, arranging, holding, aim: aimed, fits: fitsHere, me, onAim, onPick, onDrop }: {
  /** Which room, for the tests' hook: one of the abode's, or a town's building. */
  room: string;
  /** The view through the window, if the room has one (windowView.ts), and a garden's grass for a floor. */
  sky: WindowView | null;
  garden: boolean;
  colours?: RoomColours;
  pieces: Furnishing[];
  residents: Resident[];
  fields: FieldView[];
  trophies: ReturnType<typeof trophiesOf>;
  /** The treasures on this room's treasure stands, one to a stand in the order they stand (trophies.ts). */
  onStands?: TreasureInstance[];
  /** The station you are working at by hand: the view becomes your own, over it. */
  focus?: number | null;
  play?: RefObject<HandPlay | null>;
  talking: string | null;
  onTalk?: (key: string) => void;
  held: RefObject<Held>;
  gender: 'male' | 'female';
  still: boolean;
  arranging: boolean;
  holding: Holding | null;
  /** Where the held piece is shown, and whether it may stand there (RoomMode says, by furniture.ts's rule). */
  aim?: { x: number; z: number } | null;
  fits?: boolean;
  /** Where you stand, kept by whoever asks where a piece may go. */
  me?: RefObject<Mover>;
  /** A spot chosen without setting it down: a finger's tap, which only shows the piece there. */
  onAim?: (at: { x: number; z: number }) => void;
  onPick: (index: number) => void;
  onDrop: (x: number, z: number) => void;
}) {
  const ramp = useMemo(() => toonRamp(), []);
  const ground = useMemo<Ground>(() => ({ height: () => 0, waterLevel: -10, solids: roomSolids(pieces) }), [pieces]);
  // Where the figure stands, moved each frame below; the figure reads it through a walker's shape,
  // neither riding nor striking.
  const own = useRef<Mover>({ x: ROOM_ENTRY.x, y: 0, z: ROOM_ENTRY.z, vx: 0, vy: 0, vz: 0, facing: 0, grounded: true });
  const body = me ?? own;
  // A room opened (or another stepped into) starts you at its door.
  useLayoutEffect(() => {
    body.current = { x: ROOM_ENTRY.x, y: 0, z: ROOM_ENTRY.z, vx: 0, vy: 0, vz: 0, facing: 0, grounded: true };
  }, [body]);
  const walker = useMemo(
    (): FigureWalker =>
      ({
        get mover() {
          return body.current;
        },
        // Indoors the sword stays in its scabbard and no guard is up; the figure reads these every frame.
        ...figureAtRest(),
        ground,
      }),
    [ground],
  );
  // Each frame: the figure moves, and the camera keeps above and in front of it, looking in. The
  // room stays in view: the camera drifts a little after the figure, never far from the middle.
  const { camera, size } = useThree();
  // On a narrow screen (a phone held upright) the room is wider than the view: walking, the camera
  // keeps nearer over you so you stay in it; arranging, it draws back until the whole room shows, so
  // every piece can be reached with a finger (2026-12-06: the side pieces were off the screen).
  const { lightWalk } = useSettings();
  const fingers = useFingers();
  const aspect = size.width / Math.max(1, size.height);
  const halfWide = Math.atan(Math.tan(((camera as THREE.PerspectiveCamera).fov ?? 40) * (Math.PI / 360)) * aspect);
  const back = arranging ? Math.min(3, Math.max(1, (ROOM_W / 2 + 0.6) / (Math.hypot(10.5, 12.5) * Math.tan(halfWide)))) : 1;
  const follow = aspect < 1 ? 0.9 : 0.45;
  // Cards and sprites (a beast with no model, a ripe crop's icon) are kept out of the ink, on a layer
  // of their own that the camera has to be told to draw, as the walk's is (WalkScene.tsx).
  useEffect(() => {
    camera.layers.enable(NO_INK_LAYER);
  }, [camera]);
  const look = useRef(new THREE.Vector3());
  // Where the camera is headed this frame, one vector reused rather than two new ones a frame.
  const camAim = useMemo(() => new THREE.Vector3(), []);
  const first = useRef(true);
  const at = focus !== null ? pieces[focus] : null;
  useFrame((_, raw) => {
    const dt = Math.min(0.05, raw);
    const k = first.current || still ? 1 : Math.min(1, dt * 4);
    first.current = false;
    if (at) {
      // Working by hand: your own eyes, standing at the front of the station and looking down into it.
      const fx = -Math.sin(at.rot);
      const fz = -Math.cos(at.rot);
      const view = stationView(at.kind);
      camera.position.lerp(new THREE.Vector3(at.x + fx * view.back, view.up, at.z + fz * view.back), k);
      look.current.lerp(new THREE.Vector3(at.x, view.at, at.z), k);
      camera.lookAt(look.current);
      return;
    }
    body.current = step(body.current, held.current ?? { forward: 0, right: 0, sprint: false, jump: false }, 0, dt, ground);
    const m = body.current;
    if (back > 1) {
      // The whole room, from further back and square on.
      camera.position.lerp(camAim.set(0, 10.5 * back, 0.6 - 13.1 * back), k);
      look.current.lerp(camAim.set(0, 0.4, 0.6), k);
    } else {
      camera.position.lerp(camAim.set(m.x * follow, 10.5, m.z * 0.35 - 12.5), k);
      look.current.lerp(camAim.set(m.x * Math.max(0.6, follow), 0.8, m.z * 0.5 + 0.6), k);
    }
    camera.lookAt(look.current);
  });
  // Where the pointer is on the floor, for a piece in your hands: the room's own say (aimed) when given.
  const [pointed, setPointed] = useState<{ x: number; z: number } | null>(null);
  const aim = aimed !== undefined ? aimed : pointed;
  const setAim = onAim ?? setPointed;
  // How the floor was last pressed: a mouse sets a piece down with its click, a finger only shows it.
  const pressedWith = useRef('mouse');
  const ghost: Furnishing | null = holding && aim ? { kind: holding.kind, x: aim.x, z: aim.z, rot: holding.rot, own: holding.index === undefined || pieces[holding.index]?.own } : null;
  const fits = ghost ? (fitsHere ?? standBlocker(pieces, ghost, holding?.index ?? -1) === null) : false;
  const plotOf = useMemo(() => fieldPlots(pieces), [pieces]);
  // For the tests: the figure, the furniture, and a frame drawn on demand (a hidden page draws none).
  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') Object.assign(window, { __room: { walker, room, pieces, camera, frame: () => advance(performance.now()) } });
  }, [walker, room, pieces, camera]);
  return (
    <>
      <color attach="background" args={['#0b0e10']} />
      <GateShaders />
      <RoomLight />
      <Shell ramp={ramp} sky={sky} garden={garden} colours={colours} still={still} />
      {/* The floor, for the pointer while arranging: where a held piece would go down. */}
      {arranging && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.01, 0]}
          visible={false}
          onPointerMove={(e: ThreeEvent<PointerEvent>) => {
            if (e.nativeEvent.pointerType === 'mouse') setAim({ x: snap(e.point.x), z: snap(e.point.z) });
          }}
          onPointerDown={(e: ThreeEvent<PointerEvent>) => {
            pressedWith.current = e.nativeEvent.pointerType;
          }}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            if (!holding) return;
            e.stopPropagation();
            const at = { x: snap(e.point.x), z: snap(e.point.z) };
            // A finger shows the piece there first; Place here sets it down (RoomMode).
            if (pressedWith.current === 'mouse') onDrop(at.x, at.z);
            else setAim(at);
          }}
        >
          <planeGeometry args={[ROOM_W, ROOM_D]} />
        </mesh>
      )}
      {pieces.map((p, i) =>
        holding?.index === i ? null : (
          <Piece
            key={`${i}-${p.kind}`}
            p={p}
            ramp={ramp}
            onClick={
              arranging && !holding
                ? (e) => {
                    e.stopPropagation();
                    onPick(i);
                  }
                : !arranging && onTalk && plotOf.has(i)
                  ? (e) => {
                      e.stopPropagation();
                      onTalk(`field:${plotOf.get(i)}`);
                    }
                  : !arranging && onTalk && STATION_OF[p.kind]
                    ? (e) => {
                        e.stopPropagation();
                        onTalk(`station:${i}`);
                      }
                    : undefined
            }
          />
        ),
      )}
      {pieces.map((p, i) => {
        const plot = plotOf.get(i);
        const view = plot === undefined || holding?.index === i ? undefined : fields[plot];
        return view?.crop ? <FieldCrop key={`crop-${i}`} p={p} view={view} ramp={ramp} /> : null;
      })}
      {ghost && <Piece p={ghost} ramp={ramp} ghost={fits ? '#4fbf9f' : '#d0473c'} />}
      <Trophies hung={trophies} ramp={ramp} onLook={onTalk} />
      {pieces
        .filter((p) => p.kind === 'stand')
        .map((p, k) => (onStands[k] ? <TreasureOrb key={`orb-${onStands[k].uid}`} at={p} treasure={onStands[k]} still={still} onLook={onTalk} /> : null))}
      <Residents who={residents} pieces={pieces} still={still} ramp={ramp} talking={talking} onTalk={onTalk} me={body} />
      {at && play && <StationFx p={at} play={play} />}
      {/* Working by hand, you see through your own eyes: no figure of yours in the way. */}
      <group visible={!at}>
        <PlayerFigure walker={walker} gender={gender} still={still} ramp={ramp} sword={false} />
      </group>
      {/* The lines at the screen's own size, as in the walk: at half, every wall and figure had a staircase
          for an edge, in a room that draws several times faster than it needs to. */}
      <InkPass glow={false} crisp={!lightWalk && !fingers} />
    </>
  );
}

/** A Heaven and Earth Treasure on its stand: a slow light in its element's colour, turning above the plate. */
function TreasureOrb({ at, treasure, still, onLook }: { at: Furnishing; treasure: TreasureInstance; still: boolean; onLook?: (key: string) => void }) {
  const orb = useRef<THREE.Group>(null);
  const colour = ELEMENT_INFO[treasureDef(treasure).element].color;
  useFrame(({ clock }) => {
    const g = orb.current;
    if (!g || still) return;
    const t = clock.elapsedTime;
    g.position.y = 1.4 + Math.sin(t * 1.3 + treasure.uid) * 0.05;
    g.rotation.y = t * 0.6;
  });
  return (
    <group
      ref={orb}
      position={[at.x, 1.4, at.z]}
      onClick={
        onLook
          ? (e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onLook(`treasure:${treasure.uid}`);
            }
          : undefined
      }
    >
      <mesh>
        <octahedronGeometry args={[0.2]} />
        <meshBasicMaterial color={colour} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.32, 16, 12]} />
        <meshBasicMaterial color={colour} transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** The bosses you have slain, each a portrait in a lacquered frame on the hall's side walls (trophies.ts). */
function Trophies({ hung, ramp, onLook }: { hung: ReturnType<typeof trophiesOf>; ramp: THREE.Texture; onLook?: (key: string) => void }) {
  const mats = useMemo(() => ({ frame: toon(C.lacquer, ramp), paper: toon(C.paper, ramp) }), [ramp]);
  return (
    <>
      {hung.slice(0, TROPHY_SLOTS.length).map((t, i) => {
        const at = TROPHY_SLOTS[i];
        return (
          <group
            key={t.boss.id}
            position={[at.x, at.y, at.z]}
            rotation={[0, at.rot, 0]}
            onClick={
              onLook
                ? (e: ThreeEvent<MouseEvent>) => {
                    e.stopPropagation();
                    onLook(`trophy:${t.boss.id}`);
                  }
                : undefined
            }
          >
            <mesh material={mats.frame}>
              <boxGeometry args={[FRAME.w, FRAME.h, 0.06]} />
            </mesh>
            <mesh position={[0, 0, 0.032]} material={mats.paper}>
              <planeGeometry args={[FRAME.w - 0.12, FRAME.h - 0.12]} />
            </mesh>
            <mesh position={[0, -0.02, 0.036]} ref={(m) => m?.layers.set(NO_INK_LAYER)}>
              <planeGeometry args={[FRAME.w - 0.2, FRAME.w - 0.2]} />
              <meshBasicMaterial map={portraitTexture(t.boss.id)} transparent alphaTest={0.3} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

/**
 * A station you have stepped up to (the cauldron, the anvil, the desk...): a batch started and worked
 * here by hand, made beside whatever you are doing (JOLicorice), set down or swapped for another here;
 * and the main work's own batch of this craft, if it is under way, to tend by hand as before.
 */
function StationCard({ name, skill, said, onTend, onStart, onClose }: { name: string; skill: HandSkill; said: string | null; onTend: () => void; onStart: (actionId: string) => void; onClose: () => void }) {
  const game = useGame();
  const s = game.state;
  const by = byHandBatch(s, skill);
  const elsewhere = by ? null : byHandBatch(s);
  const batch = batchInHand(s, skill);
  const why = handBlocker(s, skill);
  const words = HAND_WORDS[skill];
  const can = Object.values(SKILL_ACTIONS).filter((a) => a.skill === skill && canPerform(s, a).ok);
  const [pick, setPick] = useState('');
  const push = !pushBlocker(s, skill) && (
    <>
      {/* Roadmap stage 58: once worked, a batch with grades may be pushed, which is the only way it bursts. */}
      {/* Which batch the push changes, said over it (the Foundations audit, 8 Dec 2026). */}
      {handTarget(s, skill) && <span className="text-xs">Pushing changes only your {handTarget(s, skill)}:</span>}
      <button type="button" className="small" onClick={() => game.pushHand(skill)}>
        Push it further
      </button>
      <span className="text-xs">
        +{PUSH_QUALITY} quality, and a {Math.round(PUSH_BURST * 100)}% chance the batch bursts. A burst loses this batch and nothing else.
        {masterpieceNeeds(s, skill).length === 0 && ' If it holds, a masterpiece is more likely.'}
      </span>
    </>
  );
  return (
    <aside className="walk-hud room-card" aria-label={name}>
      <button type="button" className="small room-card-close" aria-label="Close" onClick={onClose}>
        <CloseMark />
      </button>
      <strong>{name}</strong>
      {by ? (
        <>
          <span className="text-sm">
            By hand: {by.name}, {pct(byHandProgress(game), 0)} done
          </span>
          {batch && <span className="text-xs">Your {batch.name} waits here until it is out.</span>}
          {push}
          <button type="button" className="small" onClick={() => game.stopByHand()}>
            Set the {by.name} down
          </button>
          <span className="text-xs">Nothing in it is spent until it comes out.</span>
        </>
      ) : batch ? (
        <>
          <span className="text-sm">
            {words.making}: {batch.name}
          </span>
          <button type="button" className="small primary" disabled={!!why} onClick={onTend}>
            {words.act}
          </button>
          {why && <span className="text-xs">{why}</span>}
          {push}
        </>
      ) : (
        <span className="text-sm">{words.idle}</span>
      )}
      <span className="text-sm">{by ? 'Or start another by hand instead:' : 'Start a batch by hand:'}</span>
      <div className="row wrap">
        <select aria-label="Recipe to start by hand" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">Choose a recipe…</option>
          {can.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <button type="button" className="small" disabled={!pick} onClick={() => onStart(pick)}>
          Start by hand
        </button>
      </div>
      <span className="text-xs">
        One batch, made beside what you are doing: meditating, gathering or a fight goes on.
        {batch && !by ? ` Your ${batch.name} waits while it is made.` : ''}
        {elsewhere ? ` Your ${elsewhere.name} by hand is set down for it.` : ''}
      </span>
      <span className="text-xs">
        {isQualitySkill(skill)
          ? `A steady hand adds up to +${HAND_QUALITY_MAX} quality to the batch when it comes out, or for something with no grades, up to a ${Math.round(HAND_DOUBLE_MAX * 100)}% chance it comes out twice.`
          : `A steady hand gives up to a ${Math.round(HAND_DOUBLE_MAX * 100)}% chance the batch comes out twice.`}{' '}
        It never makes it faster.
      </span>
      {/* A master's line (roadmap stage 58): what a masterpiece still waits on, once the level is there. */}
      {isQualitySkill(skill) && skillLevel(s, skill) >= MASTERPIECE_LEVEL && (
        <span className="text-xs">
          {masterpieceNeeds(s, skill).length
            ? `A masterpiece also needs ${masterpieceNeeds(s, skill).join(' and ')}.`
            : 'A batch worked by hand at the top grade may now and then give a masterpiece, a grade above the top.'}
        </span>
      )}
      {said && <span className="text-sm room-card-said">{said}</span>}
      {skill === 'alchemy' && s.crafting.pillStorm && <PillStormLines />}
    </aside>
  );
}

/**
 * A Heaven-Grade pill's own tribulation (roadmap stage 58, systems/fineCraft.ts), at the end of the
 * batch worked by hand that called it, until you stand through it or let it pass. Letting it pass costs nothing.
 */
function PillStormCard() {
  return (
    <aside className="walk-hud room-card" aria-label="A pill's tribulation" role="status">
      <PillStormLines />
    </aside>
  );
}

function PillStormLines() {
  const game = useGame();
  const s = game.state;
  const storm = s.crafting.pillStorm;
  if (!storm) return null;
  const name = ITEMS[storm.itemId]?.name ?? 'pill';
  return (
    <>
      <strong>⛈️ Clouds over your {name}</strong>
      <span className="text-xs">
        A {pct(pillStormChance(s), 0)} chance of {pillStormGift(storm.qty)} more. If a bolt gets through, one {name} is lost. Letting it pass costs nothing.
      </span>
      <div className="row wrap">
        <button type="button" className="primary small" onClick={() => game.answerPillStorm(true)}>
          Stand through it
        </button>
        <button type="button" className="small" onClick={() => game.answerPillStorm(false)}>
          Let it pass
        </button>
      </div>
    </>
  );
}

/** A spirit field as the room shows it: open yet or not, what grows in it, how far, and whether it is ripe. */
interface FieldView {
  open: boolean;
  crop: { id: string; icon: string } | null;
  /** From 0, just planted, to 1, grown. */
  grown: number;
  ripe: boolean;
}

/** Rows of a crop coming up in a field, taller as it grows, gold when ripe, with its icon standing over it then. */
function FieldCrop({ p, view, ramp }: { p: Furnishing; view: FieldView; ramp: THREE.Texture }) {
  const d = FURNITURE.field;
  const tall = 0.08 + 0.42 * view.grown;
  const mat = useMemo(() => toon(view.ripe ? C.ripe : C.sprout, ramp), [view.ripe, ramp]);
  const spots = useMemo(() => [-0.3, 0.3].flatMap((z) => [-0.75, -0.25, 0.25, 0.75].map((x) => [x * (d.w / 2.2), z * (d.d / 1.2)] as const)), [d.w, d.d]);
  const icon = view.crop && view.ripe ? cropIconTexture(view.crop.id, view.crop.icon) : null;
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, p.rot, 0]}>
      {spots.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.18 + tall / 2, z]} material={mat}>
          <coneGeometry args={[0.12, tall, 6]} />
        </mesh>
      ))}
      {icon && (
        <sprite position={[0, 1.05, 0]} scale={[0.7, 0.7, 0.7]} ref={(s) => s?.layers.set(NO_INK_LAYER)}>
          <spriteMaterial map={icon} transparent alphaTest={0.3} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
}

/** How fast those who live here go about the room: an unhurried walk, a beast a little quicker. */
const PACE = { person: 0.8, beast: 1 };
/** The tallest a beast is drawn indoors, in metres: the size of a big dog, a qilin's head at your shoulder. */
const BEAST_TALLEST = 1.2;

/**
 * Those who live in the room (residents.ts), going from spot to spot and staying a while at each,
 * drawn as they are in the walk. Moving the furniture onto somebody sends them somewhere free.
 */
function Residents({ who, pieces, still, ramp, talking, onTalk, me }: {
  who: Resident[];
  pieces: Furnishing[];
  still: boolean;
  ramp: THREE.Texture;
  /** The one you are talking to stays where they are, turned to you. */
  talking: string | null;
  onTalk?: (key: string) => void;
  me: RefObject<Mover>;
}) {
  const solids = useMemo(() => ({ person: residentSolids(pieces, false), beast: residentSolids(pieces, true) }), [pieces]);
  const nests = useMemo(() => pieces.filter((p) => p.kind === 'nest').map((p) => ({ x: p.x, z: p.z })), [pieces]);
  const live = useRef<(Wander & { phase: number; speed: number })[]>([]);
  const groups = useRef<(THREE.Group | null)[]>([]);
  // For the tests: who is where (window.__room, above).
  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') Object.assign(window, { __residents: () => who.map((f, i) => ({ key: f.key, ...live.current[i] })) });
  }, [who]);
  useFrame((_, raw) => {
    const dt = still ? 0 : Math.min(raw, 0.1);
    who.forEach((f, i) => {
      const beast = f.kind === 'beast';
      const walls = beast ? solids.beast : solids.person;
      const homes = beast ? nests : [];
      // Everybody else, where they are and where they are going, to keep clear of.
      const others = live.current.flatMap((o, j) => (j === i || !o || j >= who.length ? [] : [o, { x: o.tx, z: o.tz }]));
      let was = live.current[i];
      const stay = f.stay;
      if (stay) was ??= { x: stay.x, z: stay.z, tx: stay.x, tz: stay.z, facing: stay.facing, moving: false, wait: 1, phase: i * 1.3, speed: 0 };
      else if (!was || (!was.moving && !freeAt(walls, was.x, was.z))) was = { ...firstSpot(walls, Math.random, homes, others), phase: i * 1.3, speed: 0 };
      const pace = beast ? PACE.beast : PACE.person;
      // Somebody who stays (a keeper, a guest at a table) turns back to where they were looking.
      let next = stay ? { ...was, facing: was.facing + angleDelta(was.facing, stay.facing) * Math.min(1, dt * 3) } : wanderStep(was, walls, Math.random, dt, pace, homes, others);
      if (f.key === talking) {
        // Stopped where they were, and turned to you.
        const you = me.current;
        const toYou = Math.atan2(you.x - was.x, you.z - was.z);
        next = { ...was, tx: was.x, tz: was.z, moving: false, wait: Math.max(was.wait, 2), facing: was.facing + angleDelta(was.facing, toYou) * Math.min(1, dt * 6) };
      }
      live.current[i] = { ...next, phase: was.phase + dt * (next.moving ? 3 : 1), speed: next.moving ? pace : 0 };
      const g = groups.current[i];
      if (g) {
        g.position.set(next.x, 0, next.z);
        g.rotation.y = next.facing;
      }
    });
  });
  return (
    <>
      {who.map((f, i) => (
        <group
          key={f.key}
          ref={(el) => {
            groups.current[i] = el;
          }}
          onClick={
            onTalk
              ? (e: ThreeEvent<MouseEvent>) => {
                  e.stopPropagation();
                  onTalk(f.key);
                }
              : undefined
          }
        >
          {f.kind === 'beast' ? <BeastFollower follower={f} live={() => live.current[i]} ramp={ramp} tallest={BEAST_TALLEST} /> : <PersonFollower follower={f} live={() => live.current[i]} ramp={ramp} still={still} />}
          {/* Where a click finds them: a column round the body, easier to hit than the model's own shape. */}
          {onTalk && (
            <mesh visible={false} position={[0, f.kind === 'beast' ? 0.5 : 0.95, 0]}>
              <cylinderGeometry args={[0.55, 0.55, f.kind === 'beast' ? 1 : 1.9, 8]} />
            </mesh>
          )}
        </group>
      ))}
    </>
  );
}

const toon = (colour: string, ramp: THREE.Texture, side: THREE.Side = THREE.FrontSide) => new THREE.MeshToonMaterial({ color: colour, gradientMap: ramp, side });

/** The floor, the back and side walls with their pillars, and a window onto the sky. */
/** A room's walls and pillars in colours of its own: a sect's main hall in the sect's. */
export interface RoomColours {
  wall: string;
  pillar: string;
}

/**
 * The abode's light (the owner's lighting pass, 2026-11-17): daylight from the window side casting
 * soft shadows across the floor, warm lamplight filling the room, and a cool bounce from below, in
 * place of the flat even light that left every piece looking pasted on. The floor is painted, not
 * lit (its colours are the room's own), so the shadows fall on a clear sheet laid just above it.
 */
function RoomLight() {
  const key = useRef<THREE.DirectionalLight>(null);
  const casting = useShadows(key, fitRoomShadow);
  return (
    <>
      {/* Enough of it that a lantern or a cabinet on the shaded side is a thing and not a black shape. */}
      <hemisphereLight args={['#fff1dc', '#5a5a5e', 1.1]} />
      <directionalLight ref={key} castShadow={casting} position={[-6, 12, -8]} intensity={2} color="#fff4e2" />
      <pointLight position={[2.5, 3.2, 1.5]} intensity={4} distance={14} decay={1.6} color="#ffc98a" />
      {casting && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow userData={{ shadowRole: true }} renderOrder={1}>
          <planeGeometry args={[ROOM_W, ROOM_D]} />
          <shadowMaterial opacity={0.32} color="#1a1008" depthWrite={false} />
        </mesh>
      )}
    </>
  );
}

/** The window light's shadow box: the whole room, which is small, so the map is sharp. */
function fitRoomShadow(light: THREE.DirectionalLight, size: number) {
  const cam = light.shadow.camera;
  cam.left = cam.bottom = -ROOM_W * 0.75;
  cam.right = cam.top = ROOM_W * 0.75;
  cam.near = 1;
  cam.far = 40;
  cam.updateProjectionMatrix();
  light.shadow.mapSize.set(Math.min(size, 1024), Math.min(size, 1024));
  light.shadow.bias = -0.0005;
  light.shadow.normalBias = 0.04;
  light.target.position.set(0, 0, 0);
  light.target.updateMatrixWorld();
}

function Shell({ ramp, sky, garden, colours, still = false }: { ramp: THREE.Texture; sky: WindowView | null; garden: boolean; colours?: RoomColours; still?: boolean }) {
  const mats = useMemo(
    () => ({
      floor: toon(garden ? '#5f7a44' : '#7a5a3c', ramp),
      wall: toon(colours?.wall ?? '#e6dcc8', ramp),
      skirting: toon('#3a2a20', ramp),
      pillar: toon(colours?.pillar ?? '#8f2b22', ramp),
      beam: toon('#5a3a26', ramp),
    }),
    [ramp, garden, colours],
  );
  const skyTex = useMemo(() => {
    if (!sky) return null;
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, sky.sky[1]);
    grad.addColorStop(1, sky.sky[0]);
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 64);
    return new THREE.CanvasTexture(c);
  }, [sky?.sky[0], sky?.sky[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  const W = ROOM_W;
  const D = ROOM_D;
  return (
    <group>
      <mesh material={mats.floor} position={[0, -0.05, 0]}>
        <boxGeometry args={[W + 0.8, 0.1, D + 0.8]} />
      </mesh>
      {/* Floorboards: faint lines across, so the floor reads as wood and the room as a size. */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} material={mats.skirting} position={[0, 0.002, -D / 2 + (i + 1) * (D / 10)]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W, 0.03]} />
        </mesh>
      ))}
      <mesh material={mats.wall} position={[0, WALL_H / 2, D / 2 + 0.2]}>
        <boxGeometry args={[W + 0.8, WALL_H, 0.4]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} material={mats.wall} position={[side * (W / 2 + 0.2), WALL_H / 2, 0]}>
          <boxGeometry args={[0.4, WALL_H, D + 0.8]} />
        </mesh>
      ))}
      {/* A dark skirting along the foot of the walls, and a beam along their tops. */}
      <mesh material={mats.skirting} position={[0, 0.2, D / 2 - 0.02]}>
        <boxGeometry args={[W, 0.4, 0.06]} />
      </mesh>
      <mesh material={mats.beam} position={[0, WALL_H - 0.15, D / 2 - 0.05]}>
        <boxGeometry args={[W + 0.8, 0.3, 0.3]} />
      </mesh>
      {[-W / 2 + 0.2, -W / 6, W / 6, W / 2 - 0.2].map((x) => (
        <mesh key={x} material={mats.pillar} position={[x, WALL_H / 2, D / 2 - 0.15]}>
          <cylinderGeometry args={[0.2, 0.22, WALL_H, 10]} />
        </mesh>
      ))}
      {skyTex && (
        <group position={[0, 2.4, D / 2 - 0.02]}>
          <mesh material={mats.beam}>
            <boxGeometry args={[3.4, 2.2, 0.08]} />
          </mesh>
          <mesh position={[0, 0, -0.05]}>
            <planeGeometry args={[3, 1.8]} />
            <meshBasicMaterial map={skyTex} side={THREE.DoubleSide} />
          </mesh>
          {sky?.stars && <WindowStars />}
          {sky?.weather && <WindowWeather kind={sky.weather} still={still} />}
          {/* The window's lattice. */}
          {[-0.75, 0, 0.75].map((x) => (
            <mesh key={x} material={mats.beam} position={[x, 0, -0.07]}>
              <boxGeometry args={[0.05, 1.8, 0.04]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

/** A scatter of stars on the night sky in the window: fixed points, the same every night. */
function WindowStars() {
  const points = useMemo(() => Array.from({ length: 18 }, (_, i) => [((i * 0.6180339) % 1) * 2.8 - 1.4, ((i * 0.3819660 + 0.2) % 1) * 1.6 - 0.8] as const), []);
  return (
    <group position={[0, 0, -0.055]}>
      {points.map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <planeGeometry args={[0.025, 0.025]} />
          <meshBasicMaterial color="#fff6d8" side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

const WEATHER_LOOK: Record<Weather, { colour: string; size: [number, number]; fall: number; sway: number }> = {
  petals: { colour: '#f4b8c8', size: [0.05, 0.04], fall: 0.25, sway: 0.18 },
  rain: { colour: '#a8c8e0', size: [0.012, 0.16], fall: 2.2, sway: 0 },
  leaves: { colour: '#d8823a', size: [0.06, 0.045], fall: 0.35, sway: 0.25 },
  snow: { colour: '#f8fbff', size: [0.04, 0.04], fall: 0.18, sway: 0.1 },
};

/** The season drifting past the window: blossom, rain, leaves or snow, inside its frame. */
function WindowWeather({ kind, still }: { kind: Weather; still: boolean }) {
  const look = WEATHER_LOOK[kind];
  const flakes = useRef<THREE.Group>(null);
  const seeds = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: ((i * 0.6180339) % 1) * 2.8 - 1.4, y: ((i * 0.7548776) % 1) * 1.8 - 0.9, phase: i * 1.3 })), []);
  useFrame(({ clock }) => {
    const g = flakes.current;
    if (!g || still) return;
    const t = clock.elapsedTime;
    g.children.forEach((m, i) => {
      const s = seeds[i];
      // Falling from the top of the frame to its foot, and round again.
      const y = 0.9 - ((((0.9 - s.y + t * look.fall) % 1.8) + 1.8) % 1.8);
      m.position.set(s.x + Math.sin(t + s.phase) * look.sway * 0.3, y, 0);
      m.rotation.z = kind === 'rain' ? 0.15 : t + s.phase;
    });
  });
  return (
    <group ref={flakes} position={[0, 0, -0.06]}>
      {seeds.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, 0]}>
          <planeGeometry args={look.size} />
          <meshBasicMaterial color={look.colour} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

const C = {
  wood: '#6b4a2e', lacquer: '#3a2420', red: '#8f2b22', gold: '#c9a24a', cream: '#ece5d3', stone: '#8d8a80',
  cloth: '#a8443a', soil: '#3b2a1c', sprout: '#5f9a3e', ripe: '#c9b04a', crystal: '#8fd8e8', water: '#5fa7b8', bronze: '#8a6a3a', leaf: '#3f6e36', paper: '#efe6cf', fire: '#ff8a3a', jade: '#4fbf9f', iron: '#4a4d52',
};

type Part = { shape: 'box' | 'cyl' | 'ball' | 'cone' | 'oct'; size: [number, number, number]; at: [number, number, number]; colour: string };
const box = (w: number, h: number, d: number, x: number, y: number, z: number, colour: string): Part => ({ shape: 'box', size: [w, h, d], at: [x, y, z], colour });
const cyl = (r: number, h: number, x: number, y: number, z: number, colour: string, top = r): Part => ({ shape: 'cyl', size: [top, h, r], at: [x, y, z], colour });

/** Each piece of furniture, built from a few plain shapes in the abode's colours, sitting on the floor. */
function partsOf(kind: FurnitureKind): Part[] {
  const d = FURNITURE[kind];
  switch (kind) {
    case 'cushion': return [cyl(0.5, 0.22, 0, 0.11, 0, C.cloth), cyl(0.18, 0.04, 0, 0.23, 0, C.gold)];
    case 'lowTable': return [box(d.w, 0.08, d.d, 0, 0.41, 0, C.lacquer), ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => box(0.08, 0.38, 0.08, sx * (d.w / 2 - 0.1), 0.19, sz * (d.d / 2 - 0.1), C.lacquer)))];
    case 'incense': return [cyl(0.3, 0.45, 0, 0.3, 0, C.bronze, 0.34), cyl(0.12, 0.08, 0, 0.04, 0, C.bronze), ...[0, 1, 2].map((i) => box(0.02, 0.35, 0.02, (i - 1) * 0.08, 0.7, 0, C.cloth))];
    case 'shelf': return [box(d.w, d.h, 0.06, 0, d.h / 2, d.d / 2 - 0.03, C.lacquer), ...[0, 1, 2, 3].map((i) => box(d.w, 0.06, d.d, 0, 0.1 + i * 0.8, 0, C.wood)), box(0.08, d.h, d.d, -d.w / 2, d.h / 2, 0, C.lacquer), box(0.08, d.h, d.d, d.w / 2, d.h / 2, 0, C.lacquer), ...[0, 1, 2].map((i) => box(d.w * 0.7, 0.4, d.d * 0.6, (i % 2) * 0.2, 0.35 + i * 0.8, 0, i === 1 ? C.paper : C.cloth))];
    case 'lantern': return [cyl(0.2, 0.5, 0, 0.25, 0, C.stone), box(0.08, 0.5, 0.08, 0, 0.7, 0, C.stone), box(0.4, 0.5, 0.4, 0, 1.2, 0, C.paper), cyl(0.32, 0.12, 0, 1.5, 0, C.red, 0.05)];
    case 'screen': return [0, 1, 2, 3].map((i) => box(d.w / 4 - 0.05, d.h, 0.06, -d.w / 2 + (i + 0.5) * (d.w / 4), d.h / 2, (i % 2) * 0.12, i % 2 ? C.paper : C.cream)).concat([box(d.w, 0.08, 0.1, 0, d.h, 0.06, C.lacquer)]);
    case 'cauldron': return [{ shape: 'ball', size: [0.75, 0, 0], at: [0, 0.75, 0], colour: C.bronze }, cyl(0.6, 0.12, 0, 1.35, 0, C.bronze, 0.5), ...[0, 1, 2].map((i) => cyl(0.08, 0.4, Math.sin(i * 2.1) * 0.5, 0.2, Math.cos(i * 2.1) * 0.5, C.bronze)), cyl(0.35, 0.1, 0, 0.05, 0, C.fire, 0.2)];
    case 'herbRack': return [box(d.w, 0.06, d.d, 0, 0.5, 0, C.wood), box(d.w, 0.06, d.d, 0, 1.1, 0, C.wood), box(d.w, 0.06, d.d, 0, 1.7, 0, C.wood), box(0.08, d.h, 0.08, -d.w / 2, d.h / 2, 0, C.wood), box(0.08, d.h, 0.08, d.w / 2, d.h / 2, 0, C.wood), ...[-0.7, 0, 0.7].map((x) => cyl(0.18, 0.3, x, 0.7, 0, C.leaf)), ...[-0.5, 0.5].map((x) => cyl(0.16, 0.3, x, 1.3, 0, C.jade))];
    case 'anvil': return [box(0.5, 0.5, 0.4, 0, 0.25, 0, C.iron), box(1.2, 0.3, 0.5, 0, 0.65, 0, C.iron), box(0.35, 0.18, 0.3, 0.75, 0.68, 0, C.iron)];
    case 'hearth': return [box(d.w, 1, d.d, 0, 0.5, 0, C.stone), box(d.w * 0.5, 0.45, 0.1, 0, 0.45, -d.d / 2 - 0.02, C.fire), box(0.7, 0.8, 0.7, 0, 1.4, 0.2, C.stone)];
    case 'quench': return [box(d.w, d.h, d.d, 0, d.h / 2, 0, C.wood), box(d.w - 0.16, 0.04, d.d - 0.16, 0, d.h - 0.04, 0, C.water)];
    case 'crystal': return [cyl(0.35, 0.15, 0, 0.075, 0, C.stone, 0.3), { shape: 'oct', size: [0.42, 0, 0], at: [0, 0.75, 0], colour: C.crystal }];
    case 'plant': return [cyl(0.32, 0.4, 0, 0.2, 0, C.cream, 0.36), box(0.06, 0.3, 0.06, 0, 0.55, 0, C.wood), { shape: 'ball', size: [0.42, 0, 0], at: [0, 0.85, 0], colour: C.leaf }, { shape: 'ball', size: [0.28, 0, 0], at: [0.25, 0.7, 0.1], colour: C.leaf }];
    case 'desk': return [box(d.w, 0.08, d.d, 0, 0.71, 0, C.lacquer), box(0.1, 0.7, d.d, -d.w / 2 + 0.1, 0.35, 0, C.lacquer), box(0.1, 0.7, d.d, d.w / 2 - 0.1, 0.35, 0, C.lacquer), box(0.6, 0.02, 0.4, 0.2, 0.76, 0, C.paper), cyl(0.04, 0.3, -0.4, 0.9, 0, C.lacquer)];
    case 'pool': return [box(d.w, d.h, d.d, 0, d.h / 2, 0, C.stone), box(d.w - 0.4, 0.04, d.d - 0.4, 0, d.h - 0.02, 0, C.water)];
    case 'arrayDisc': return [cyl(d.w / 2, 0.03, 0, 0.015, 0, C.gold), cyl(d.w / 2 - 0.15, 0.04, 0, 0.02, 0, C.lacquer), cyl(d.w / 3, 0.05, 0, 0.025, 0, C.jade), cyl(d.w / 3 - 0.12, 0.06, 0, 0.03, 0, C.lacquer)];
    case 'nest': return [cyl(0.6, 0.35, 0, 0.17, 0, C.wood, 0.5), cyl(0.45, 0.06, 0, 0.36, 0, C.cloth), { shape: 'ball', size: [0.22, 0, 0], at: [0, 0.48, 0], colour: C.cream }];
    case 'workbench': return [box(d.w, 0.1, d.d, 0, 0.85, 0, C.wood), ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => box(0.1, 0.8, 0.1, sx * (d.w / 2 - 0.12), 0.4, sz * (d.d / 2 - 0.1), C.wood))), box(0.4, 0.5, 0.25, -0.5, 1.15, 0, C.cream), box(0.12, 0.4, 0.12, 0.4, 1.1, 0, C.wood)];
    // The glyph stone (roadmap stage 58): a squat stone block with a jade-ringed slab on top, where a glyph is cut.
    case 'glyphStone': return [box(d.w, 0.75, d.d, 0, 0.375, 0, C.stone), box(d.w - 0.2, 0.08, d.d - 0.2, 0, 0.79, 0, C.iron), cyl(0.3, 0.04, 0, 0.85, 0, C.jade), cyl(0.22, 0.05, 0, 0.86, 0, C.iron), box(0.04, 0.2, 0.04, 0.4, 0.93, 0.2, C.gold)];
    case 'bed': return [box(d.w, 0.4, d.d, 0, 0.2, 0, C.stone), box(d.w - 0.2, 0.1, d.d - 0.2, 0, 0.45, 0, C.cloth), box(0.5, 0.15, d.d - 0.4, -d.w / 2 + 0.4, 0.55, 0, C.cream)];
    case 'rug': return [box(d.w, 0.02, d.d, 0, 0.01, 0, C.red), box(d.w - 0.4, 0.025, d.d - 0.4, 0, 0.012, 0, C.cloth)];
    case 'field': return [
      box(d.w - 0.2, 0.18, d.d - 0.2, 0, 0.09, 0, C.soil),
      ...[-1, 1].map((sz) => box(d.w, d.h, 0.1, 0, d.h / 2, sz * (d.d / 2 - 0.05), C.wood)),
      ...[-1, 1].map((sx) => box(0.1, d.h, d.d, sx * (d.w / 2 - 0.05), d.h / 2, 0, C.wood)),
    ];
    case 'counter': return [box(d.w, d.h - 0.08, d.d, 0, (d.h - 0.08) / 2, 0, C.lacquer), box(d.w + 0.1, 0.08, d.d + 0.1, 0, d.h - 0.04, 0, C.wood), box(d.w - 0.3, 0.5, 0.04, 0, 0.45, -d.d / 2 - 0.01, C.red)];
    case 'stove': return [box(d.w, d.h - 0.1, d.d, 0, (d.h - 0.1) / 2, 0, C.stone), box(d.w * 0.4, 0.3, 0.06, 0, 0.32, -d.d / 2 - 0.02, C.fire), cyl(0.38, 0.12, -0.25, d.h - 0.02, 0, C.iron, 0.42), box(0.3, 0.06, 0.06, 0.2, d.h + 0.02, 0, C.wood)];
    case 'weaponRack': return [box(d.w, 0.1, 0.3, 0, 0.2, 0, C.wood), box(d.w, 0.1, 0.3, 0, 1.5, 0, C.wood), box(0.1, d.h, 0.1, -d.w / 2, d.h / 2, 0, C.wood), box(0.1, d.h, 0.1, d.w / 2, d.h / 2, 0, C.wood), ...[-0.6, 0, 0.6].map((x) => box(0.06, 1.6, 0.04, x, 0.95, 0.12, C.iron))];
    // The treasure on a stand is drawn by the room (TreasureOnStand), above its top plate.
    case 'stand': return [cyl(0.32, 0.12, 0, 0.06, 0, C.iron, 0.28), cyl(0.12, 0.8, 0, 0.52, 0, C.jade), cyl(0.3, 0.1, 0, 0.97, 0, C.iron, 0.34)];
    case 'teaPuppet': return [cyl(0.22, 0.5, 0, 0.25, 0, C.wood, 0.16), { shape: 'ball', size: [0.15, 0, 0], at: [0, 0.65, 0], colour: C.wood }, cyl(0.17, 0.05, 0, 0.82, 0, C.lacquer, 0.2), box(0.35, 0.06, 0.06, 0.2, 0.45, 0, C.wood), { shape: 'ball', size: [0.12, 0, 0], at: [0.4, 0.42, 0], colour: C.jade }];
    case 'wardScroll': return [box(0.06, d.h, 0.06, -d.w / 2, d.h / 2, 0, C.lacquer), box(0.06, d.h, 0.06, d.w / 2, d.h / 2, 0, C.lacquer), box(d.w + 0.1, 0.06, 0.08, 0, d.h, 0, C.lacquer), box(d.w * 0.7, d.h * 0.75, 0.02, 0, d.h * 0.55, 0, C.paper), ...[0, 1, 2].map((i) => box(0.08, 0.22, 0.03, 0, d.h * 0.78 - i * 0.35, 0, C.red))];
    case 'guqin': return [box(d.w, 0.06, d.d * 0.6, 0, 0.32, 0, C.lacquer), ...[-1, 1].map((sx) => box(0.08, 0.3, d.d * 0.5, sx * (d.w / 2 - 0.12), 0.15, 0, C.lacquer)), box(d.w * 0.95, 0.07, d.d * 0.35, 0, 0.39, 0, C.wood), ...[0, 1, 2, 3, 4, 5, 6].map((i) => box(d.w * 0.9, 0.01, 0.01, 0, 0.435, -0.12 + i * 0.04, C.cream))];
    case 'calligraphy': return [box(d.w, d.h, 0.06, 0, d.h / 2 + 0.05, 0, C.lacquer), box(d.w * 0.85, d.h * 0.85, 0.02, 0, d.h / 2 + 0.05, -0.04, C.paper), box(0.5, 0.7, 0.01, 0, d.h / 2 + 0.15, -0.055, C.lacquer), box(d.w * 0.6, 0.1, d.d, 0, 0.05, 0, C.wood)];
    case 'spiritPine': return [cyl(0.36, 0.3, 0, 0.15, 0, C.stone, 0.42), box(0.08, 0.5, 0.08, 0, 0.55, 0, C.wood), { shape: 'cone', size: [0.45, 0.5, 0], at: [0, 0.95, 0], colour: C.leaf }, { shape: 'cone', size: [0.32, 0.4, 0], at: [0.15, 1.2, 0], colour: C.jade }];
    case 'starFragment': return [cyl(0.38, 0.15, 0, 0.075, 0, C.stone, 0.32), { shape: 'oct', size: [0.38, 0, 0], at: [0, 0.62, 0], colour: C.gold }];
    // The festivals' keepsakes (data/festivals.ts).
    case 'couplets': return [box(d.w, 0.08, 0.3, 0, 0.04, 0, C.lacquer), ...[-1, 1].flatMap((sx) => [box(0.06, d.h, 0.06, sx * (d.w / 2 - 0.08), d.h / 2, 0, C.lacquer), box(0.34, d.h * 0.8, 0.02, sx * (d.w / 2 - 0.3), d.h * 0.52, -0.04, C.red), ...[0, 1, 2, 3].map((i) => box(0.14, 0.14, 0.01, sx * (d.w / 2 - 0.3), d.h * 0.82 - i * 0.36, -0.055, C.gold))]), box(d.w, 0.06, 0.08, 0, d.h, 0, C.lacquer)];
    case 'riddleLantern': return [cyl(0.25, 0.08, 0, 0.04, 0, C.lacquer), box(0.05, 1.2, 0.05, 0, 0.64, 0, C.lacquer), box(0.4, 0.05, 0.05, 0.18, 1.24, 0, C.lacquer), cyl(0.2, 0.42, 0.34, 0.98, 0, C.red, 0.2), cyl(0.12, 0.05, 0.34, 1.21, 0, C.gold), cyl(0.12, 0.05, 0.34, 0.75, 0, C.gold), box(0.03, 0.18, 0.03, 0.34, 0.63, 0, C.gold)];
    case 'willowVase': return [cyl(0.18, 0.5, 0, 0.25, 0, C.cream, 0.12), cyl(0.08, 0.15, 0, 0.55, 0, C.cream, 0.1), ...[-0.25, 0, 0.25].map((x) => box(0.02, 0.7, 0.02, x * 0.6, 0.95, 0, C.wood)), ...[-0.2, 0.05, 0.25].map((x, i) => ({ shape: 'cone' as const, size: [0.1, 0.5, 0] as [number, number, number], at: [x, 0.9 - i * 0.05, 0.05] as [number, number, number], colour: C.leaf }))];
    case 'dragonBoat': return [box(0.9, 0.08, 0.3, 0, 0.04, 0, C.lacquer), box(0.08, 0.3, 0.08, -0.3, 0.2, 0, C.lacquer), box(0.08, 0.3, 0.08, 0.3, 0.2, 0, C.lacquer), box(d.w, 0.14, 0.32, 0, 0.42, 0, C.red), box(d.w * 0.9, 0.04, 0.26, 0, 0.5, 0, C.wood), cyl(0.09, 0.3, d.w / 2 - 0.05, 0.6, 0, C.gold, 0.05), { shape: 'ball', size: [0.1, 0, 0], at: [d.w / 2 - 0.05, 0.78, 0], colour: C.gold }, cyl(0.08, 0.08, -0.5, 0.56, 0, C.cloth), ...[-0.35, -0.1, 0.15, 0.4].flatMap((x) => [-1, 1].map((sz) => box(0.03, 0.03, 0.3, x, 0.48, sz * 0.22, C.wood)))];
    case 'magpieBridge': return [box(d.w, 0.08, d.d, 0, 0.04, 0, C.jade), ...[0, 1, 2, 3, 4, 5, 6].map((i) => { const t = i / 6; return { shape: 'ball' as const, size: [0.1, 0, 0] as [number, number, number], at: [(t - 0.5) * (d.w - 0.2), 0.15 + Math.sin(t * Math.PI) * 0.5, 0] as [number, number, number], colour: i % 2 ? C.cream : C.iron }; })];
    case 'lotusLantern': return [cyl(0.28, 0.06, 0, 0.03, 0, C.water), ...[0, 1, 2, 3, 4, 5].map((i) => ({ shape: 'cone' as const, size: [0.12, 0.3, 0] as [number, number, number], at: [Math.sin((i * Math.PI) / 3) * 0.14, 0.2, Math.cos((i * Math.PI) / 3) * 0.14] as [number, number, number], colour: C.cream })), cyl(0.06, 0.18, 0, 0.3, 0, C.fire)];
    case 'jadeRabbit': return [cyl(0.25, 0.1, 0, 0.05, 0, C.lacquer), { shape: 'ball', size: [0.2, 0, 0], at: [0, 0.3, 0], colour: C.jade }, { shape: 'ball', size: [0.13, 0, 0], at: [0, 0.56, 0.06], colour: C.jade }, box(0.05, 0.24, 0.05, -0.05, 0.78, 0.04, C.jade), box(0.05, 0.24, 0.05, 0.05, 0.78, 0.04, C.jade), cyl(0.08, 0.16, 0.22, 0.18, -0.05, C.stone, 0.1), box(0.03, 0.3, 0.03, 0.18, 0.4, -0.05, C.wood)];
    case 'chrysanthemum': return [cyl(0.26, 0.36, 0, 0.18, 0, C.bronze, 0.3), box(0.04, 0.25, 0.04, 0, 0.48, 0, C.leaf), ...[[0, 0.68, 0], [0.16, 0.6, 0.06], [-0.14, 0.62, -0.06], [0.04, 0.58, -0.16]].map((at) => ({ shape: 'ball' as const, size: [0.12, 0, 0] as [number, number, number], at: at as [number, number, number], colour: C.gold }))];
    case 'plumChart': return [box(d.w, d.h, 0.05, 0, d.h / 2 + 0.05, 0, C.lacquer), box(d.w * 0.82, d.h * 0.82, 0.02, 0, d.h / 2 + 0.05, -0.035, C.paper), box(0.05, d.h * 0.6, 0.01, -0.1, d.h / 2, -0.05, C.wood), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ shape: 'ball' as const, size: [0.05, 0, 0] as [number, number, number], at: [-0.1 + ((i % 3) - 1) * 0.18, d.h * 0.3 + Math.floor(i / 3) * 0.3, -0.06] as [number, number, number], colour: i < 5 ? C.red : C.cream })), box(d.w * 0.6, 0.1, d.d, 0, 0.05, 0, C.wood)];
  }
}

/**
 * Furniture made as 3D models (art/models/furniture/<kind>.glb, shipped by `npm run art`). A kind
 * with no model is built from shapes (partsOf), so the models can arrive one at a time. The pill
 * cauldron is the one the towns' alchemists stand at (art/models/buildings/cauldron.glb).
 */
const MODELS = import.meta.glob(['../assets/models/furniture/*.glb', '../assets/models/buildings/cauldron.glb'], { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const modelUrl = (kind: FurnitureKind): string | undefined =>
  MODELS[`../assets/models/furniture/${kind}.glb`] ?? (kind === 'cauldron' ? MODELS['../assets/models/buildings/cauldron.glb'] : undefined);

/** A model's meshes, each with its paint, turned to face the room and fitted to the piece. */
type ModelMesh = { geometry: THREE.BufferGeometry; map: THREE.Texture | null };

/**
 * A copy of a model's shape with its points and normals as plain floats. The shipped models are
 * packed (npm run art): points stored as whole numbers from -1 to 1, the node's scale saying how big
 * they are. Moved into the room as they are, anything more than 1 m from the model's middle was cut
 * off there: the 4 m rug shrank and the round array circle came out square.
 */
function unpacked(source: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = source.clone();
  for (const name of ['position', 'normal']) {
    const a = g.getAttribute(name) as THREE.BufferAttribute | undefined;
    if (!a || (a.array instanceof Float32Array && !a.normalized)) continue;
    const out = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) out.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3);
    g.setAttribute(name, new THREE.BufferAttribute(out, 3));
  }
  return g;
}

/** Each model is fetched once a visit, however many rooms show it. */
const loading = new Map<FurnitureKind, Promise<ModelMesh[]>>();

function loadModel(kind: FurnitureKind, url: string): Promise<ModelMesh[]> {
  let hit = loading.get(kind);
  if (!hit) {
    hit = loadGltf(url).then((gltf) => {
      gltf.scene.updateMatrixWorld(true);
      const meshes: ModelMesh[] = [];
      gltf.scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
        // A generator's model faces +z; the room's pieces face the door, at -z.
        meshes.push({ geometry: unpacked(mesh.geometry).applyMatrix4(mesh.matrixWorld).rotateY(Math.PI), map: material.map ?? null });
      });
      if (!meshes.length) throw new Error(`${url} has no mesh`);
      // Fitted inside the piece's footprint and height, standing on the floor.
      const box = new THREE.Box3();
      for (const m of meshes) {
        m.geometry.computeBoundingBox();
        box.union(m.geometry.boundingBox!);
      }
      const d = FURNITURE[kind];
      const size = box.getSize(new THREE.Vector3());
      const scale = Math.min(d.w / size.x, d.d / size.z, d.h / size.y);
      const centre = box.getCenter(new THREE.Vector3());
      for (const m of meshes) m.geometry.translate(-centre.x, -box.min.y, -centre.z).scale(scale, scale, scale);
      return meshes;
    });
    loading.set(kind, hit);
  }
  return hit;
}

/** The kind's model once it has loaded, or null while it loads or where there is none. */
function useModel(kind: FurnitureKind): ModelMesh[] | null {
  const url = modelUrl(kind);
  const [loaded, setLoaded] = useState<{ kind: FurnitureKind; meshes: ModelMesh[] } | null>(null);
  useEffect(() => {
    if (!url) return;
    let live = true;
    loadModel(kind, url).then(
      (meshes) => live && setLoaded({ kind, meshes }),
      // A model that will not load leaves the piece built from shapes.
      () => {},
    );
    return () => {
      live = false;
    };
  }, [kind, url]);
  return loaded?.kind === kind ? loaded.meshes : null;
}

/** A piece of furniture; `ghost` draws it as a see-through shape in that colour, in your hands. */
function Piece({ p, ramp, ghost, onClick }: { p: Furnishing; ramp: THREE.Texture; ghost?: string; onClick?: (e: ThreeEvent<MouseEvent>) => void }) {
  const model = useModel(p.kind);
  const parts = useMemo(() => partsOf(p.kind), [p.kind]);
  const ghostMat = useMemo(() => (ghost ? new THREE.MeshBasicMaterial({ color: ghost, transparent: true, opacity: 0.55, depthWrite: false }) : null), [ghost]);
  const mats = useMemo(() => parts.map((part) => ghostMat ?? toon(part.colour, ramp)), [parts, ramp, ghostMat]);
  const modelMats = useMemo(
    () => model?.map((m) => ghostMat ?? new THREE.MeshToonMaterial({ color: '#ffffff', map: m.map, gradientMap: ramp })),
    [model, ramp, ghostMat],
  );
  if (model && modelMats) {
    return (
      <group position={[p.x, 0, p.z]} rotation={[0, p.rot, 0]} onClick={onClick}>
        {model.map((m, i) => (
          <mesh key={i} geometry={m.geometry} material={modelMats[i]} />
        ))}
      </group>
    );
  }
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, p.rot, 0]} onClick={onClick}>
      {parts.map((part, i) => (
        <mesh key={i} position={part.at} material={mats[i]}>
          {part.shape === 'box' && <boxGeometry args={part.size} />}
          {part.shape === 'cyl' && <cylinderGeometry args={[part.size[0], part.size[2], part.size[1], 16]} />}
          {part.shape === 'ball' && <sphereGeometry args={[part.size[0], 16, 12]} />}
          {part.shape === 'cone' && <coneGeometry args={[part.size[0], part.size[1], 8]} />}
          {part.shape === 'oct' && <octahedronGeometry args={[part.size[0], 0]} />}
        </mesh>
      ))}
    </group>
  );
}

/**
 * Somebody you have stopped to talk to in a room: who they are, and what you can do with them here
 * that you could do on their own page (an afternoon together, taking a beast out with you).
 */
function ResidentCard({ who, onClose }: { who: Follower; onClose: () => void }) {
  const game = useGame();
  const s = game.state;
  // What came of the last thing done here, so it is read where it was done: what the game wrote
  // in the log for it, or `quiet`, said here, for a change it keeps to itself.
  const [said, setSaid] = useState<string | null>(null);
  const did = (act: () => void, quiet?: string) => {
    const last = game.state.log.at(-1);
    act();
    const now = game.state.log.at(-1);
    setSaid(now && now !== last ? now.text : (quiet ?? null));
  };
  const id = who.key.slice(who.key.indexOf(':') + 1);
  let body: ReactNode = null;
  if (who.kind === 'partner' && COMPANION_BY_ID[id]) {
    const def = COMPANION_BY_ID[id];
    const can = timeCheck(s, id, Date.now());
    body = (
      <>
        <strong>
          {def.name}, {def.title}
        </strong>
        <span className="text-sm">{def.personality}</span>
        <span className="text-xs">Your Dao companion · affinity {affinity(s, id)}</span>
        <button type="button" className="small primary" disabled={!can.ok} onClick={() => did(() => game.spendTimeWith(id))}>
          Spend time together
        </button>
        {!can.ok && can.reason && <span className="text-xs">{can.reason}.</span>}
      </>
    );
  } else if (who.kind === 'child') {
    const c = s.clan.children.find((x) => x.uid === Number(id));
    const lesson = c ? lessonBlocker(s, c.uid, Date.now()) : null;
    body = c && (
      <>
        <strong>{c.name}</strong>
        <span className="text-xs">
          Your {c.gender === 'female' ? 'daughter' : 'son'}, {ageText(s, c)} · closeness {Math.round(c.closeness)}
        </span>
        <button type="button" className="small primary" onClick={() => did(() => game.spendTimeWithChild(c.uid))}>
          Spend the afternoon together
        </button>
        <button type="button" className="small" disabled={!!lesson} title={lesson ?? undefined} onClick={() => did(() => game.teachChild(c.uid))}>
          Teach them
        </button>
        {lesson && <span className="text-xs">{lesson}</span>}
      </>
    );
  } else if (who.kind === 'master') {
    const master = currentMaster(s);
    body = master && (
      <>
        <strong>
          {master.name}, {master.title}
        </strong>
        <span className="text-xs">Your master, come to see how you are getting on</span>
        {guidanceReady(s) ? (
          <button type="button" className="small primary" onClick={() => setSaid(game.askGuidance())}>
            Ask for guidance
          </button>
        ) : (
          <span className="text-sm">{master.name} nods, satisfied, and is gone before you can see them out.</span>
        )}
      </>
    );
  } else if (who.kind === 'disciple') {
    const d = s.lineage.disciples.find((x) => x.uid === Number(id));
    const why = d ? timeBlocker(s, d.uid, Date.now()) : null;
    body = d && (
      <>
        <strong>{d.name}</strong>
        <span className="text-xs">Your disciple · closeness {d.closeness}</span>
        <button type="button" className="small primary" disabled={!!why} onClick={() => did(() => game.spendTimeWithDisciple(d.uid))}>
          Spend the afternoon together
        </button>
        {why && <span className="text-xs">{why}</span>}
      </>
    );
  } else if (who.kind === 'beast') {
    const b = findBeast(s, Number(id));
    const def = b && BEAST_BY_ID[b.species];
    if (b && def) {
      const near = s.beasts.companions.slice(0, companionSlotCount(s));
      const out = near.indexOf(b.uid);
      const free = near.indexOf(null);
      body = (
        <>
          <strong>
            {def.icon} {def.name}
          </strong>
          <span className="text-xs">
            Level {beastLevel(s, b)} · {out >= 0 ? 'out with you' : 'resting in the pen'}
          </span>
          {out >= 0 ? (
            <button type="button" className="small" onClick={() => did(() => game.setCompanion(out, null), `The ${def.name} stays in the pen.`)}>
              Leave it in the pen
            </button>
          ) : (
            <button type="button" className="small primary" disabled={free < 0} onClick={() => did(() => game.setCompanion(free, b.uid), `The ${def.name} comes out with you.`)}>
              Take it out with you
            </button>
          )}
          {out < 0 && free < 0 && <span className="text-xs">Every place beside you is taken. A bigger pen makes more.</span>}
        </>
      );
    }
  }
  return (
    <aside className="walk-hud room-card" aria-label={`Talking to ${who.name}`}>
      <button type="button" className="small room-card-close" aria-label="Close" onClick={onClose}>
        <CloseMark />
      </button>
      {body}
      {said && <span className="text-sm room-card-said">{said}</span>}
    </aside>
  );
}
