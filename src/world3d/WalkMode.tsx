import { walkSkipped } from './skipped';
import { Canvas } from '@react-three/fiber';
import { useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { MONSTERS, PATHS } from '../data/combat';
import { SECRET_BY_ID } from '../data/explore';
import { REALMS } from '../data/realms';
import { ITEMS } from '../data/items';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { SKILL_ACTIONS } from '../data/skills';
import { hasFoundLandmark, hasFoundSecret, spotBlocker, spotRegrowsIn } from '../engine/systems/explore';
import { artBlocker, artCooldown, beltArt, burstCost, handSoulEnergy } from '../engine/systems/hunt';
import { adviceOn, huntAdvice } from '../engine/systems/aroundFights';
import { elementMultiplier } from '../engine/systems/combat';
import { ELEMENT_COLOR } from '../data/palette';
import { MANUALS } from '../data/manuals';
import { CombatFx } from './CombatFx';
import { canvasShadows } from './sunShadows';
import { ambience, ELEMENT_PITCH, playSfx, playStep } from '../audio/engine';
import { ambienceLevels, strideFor, surfaceAt, waterPoints } from './walkSound';
import { lifeAt } from './life';
import { raidLeft, sectDefence } from '../engine/systems/ownSect';
import { raiderDef, raidSecondsLeft } from '../engine/systems/raid';
import { playerStats } from '../engine/stats';
import { REGION_MAP } from '../data/map';
import { currentRegionId, regionName } from '../engine/systems/map';
import { calendar } from '../engine/systems/time';
import { DAY_REAL_SEC } from '../data/time';
import { skyAt, weatherAt, type WeatherKind } from './sky';
import { pinchZoom } from './touch';
import { TouchControls, type BeltArt } from './TouchControls';
import { MenuButton, WalkCard, WalkMenu } from './PhoneHud';
import { CornerLeaveButton } from './CornerLeaveButton'; // the Foundations audit, 8 Dec 2026
import { ControlsButton, ControlsPanel, DeskBelt } from './DeskHud';
import { beltMarks, firstWord, gatherVerb, inFight, type ContextOption } from './touchHud';
import { roleOf } from '../data/techniqueRole';
import { elementArt, pathArt, techniqueArt } from '../ui/art/gameArt';
import { keyName, updateSettings, useSettings } from '../platform/settings';
import { carriesSword } from './sword';
import { hitAfter } from './swordPlay';
import { timingFor } from './swordClips';
import { FORM_COLOUR, FORM_OF, formFx } from './swordForms';
import { Bar, Modal } from '../ui/components';
import { AuctionHall } from '../ui/pages/AuctionPage';
import { SectSheet, TeleportOffer } from '../ui/pages/PlaceSheet';
import { MarketVenue, RestaurantVenue, TeahouseVenue } from '../ui/pages/SettlementPanel';
import { fmtBar } from '../ui/format';
import { useDialogFocus } from '../ui/useDialogFocus';
import { pressable } from '../ui/shortcuts';
import { useGame } from '../ui/useGame';
import { LoadingHold } from '../ui/LoadingScroll';
import { EntryWatch } from './entry';
import { inside as inWall, inTrunk, type Mover } from './controller';
import { LandmarkCard, MiniMap, RegionMapSheet, SecretSheet, WaystoneSheet } from './ExploreSheets';
import { SEARCH_VERB } from './finds';
import type { Foe, HerdEvent } from './herd';
import { HuntField, sizeOf } from './hunting';
import { HuntScene } from './HuntScene';
import { heightAt, WALK_RADIUS } from './terrain';
import { OWN_SECT_REGION, ownSectSite, RAID_GATE_Z, RAID_ROAD_Z, SECT_STYLE, siteFor, type Door, type Place } from './site';
import { newRaidParty } from './raiders';
import { followersOf } from './followers';
import { beastModelFor } from './playerModel';
import { mountFor, noMountReason } from './riding';
import { StormScene } from './StormScene';
import { partnerDef } from '../engine/systems/companions';
import { plantBlocker, treasuresToRaise } from '../engine/systems/tribulation';
import { ownSectPeople, peopleFor, talkFirst, type Npc } from './people';
import type { IndoorVenue } from '../data/interiors';
import { RIVALS } from '../data/rivals';
import { headOf } from '../data/sectElders';
import { SECT_BY_ID, type Alignment } from '../data/sects';
import InteriorMode from './InteriorMode';
import { TalkSheet } from './TalkSheet';
import { WalkScene } from './WalkScene';
import { Walker } from './walker';
import { bearingWords, placeCaches, type CacheSpot, type GatherSpot, type SecretSpot, type Waystone } from './wilds';
import { CacheScene } from './CacheScene';
import { MeetingSheet } from '../ui/MeetingSheet';
import { GlintScene, HiddenPlaceCard, HiddenPlacesScene, WandererScene } from './WildsFinds';
import { hiddenLayout } from './site';
import { glintToday, glintWaiting, hiddenPlaceShown, wandererToday, wandererWaiting } from '../engine/systems/roads';
import { isDug } from '../engine/systems/caches';
import { NoWebgl, WebglGuard } from './WebglGuard';
import { useFingers } from './pointer';
import { canvasDpr, type SmoothMemory } from './smooth';
import { boltWords, SEASON_BOLT_NOTE } from '../ui/seasonHand';
import './walk.css';

/**
 * Walking a region in third person (docs/SPEC.md (M19), M19.1).
 *
 * Its own download: the World page imports this lazily, so nobody who never presses Walk fetches
 * three.js. A full-screen dialog like the tribulation: drawn outside the app's root, which is made
 * inert behind it; Escape or Leave closes it, and focus goes back to the button that opened it.
 *
 * The scene is not the only thing on screen. Where you are, your health and qi, and the controls
 * are real text, so they can be read out and read at any size.
 *
 * Doors (M19.3): standing at a venue's door, or in the market square, or at the foot of the sect's
 * hall, offers the way in; F, Enter or a click opens the same screen as on the map, over the
 * scene. While it is open the figure stands still and the venue has the keyboard: Escape closes
 * the venue, not the walk, and typing in the market's search box does not walk anybody anywhere.
 *
 * Exploring (M19.5): the same F gathers at a spot, searches a secret, or reads a waystone, whichever
 * you are standing at (somebody to talk to comes first, then a door). Walking onto a landmark finds
 * it. M opens the region's map.
 *
 * Hunting (M19.6): J or a click strikes whatever is in reach, K bursts qi into a heavy blow. The
 * engine rolls every blow and pays every kill; a monster's swing that comes down while you are
 * still in reach is rolled against you, and one that finds you gone is dodged.
 *
 * Phones (M19.8): a thumbstick and buttons (TouchControls.tsx), a drag to turn and a pinch to zoom,
 * and a lighter drawing (the device setting "Lighter walking mode", on by default on a phone,
 * switched here too).
 */

const KEYS: Record<string, 'forward' | 'back' | 'left' | 'right' | 'sprint' | 'jump' | 'turnLeft' | 'turnRight'> = {
  KeyW: 'forward', ArrowUp: 'forward',
  KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'sprint', ShiftRight: 'sprint',
  Space: 'jump',
  KeyQ: 'turnLeft', KeyE: 'turnRight',
};

const VENUE_TITLE = { market: 'Market', auction: 'Auction House', restaurant: 'Restaurant', teahouse: 'Teahouse' } as const;
const INDOOR_ORDER: IndoorVenue[] = ['teahouse', 'restaurant', 'auction'];
/** Exactly `n` places: the first `n` of `list`, and empty places after them. */
const upTo = <T,>(n: number, list: T[]): (T | null)[] => Array.from({ length: n }, (_, i) => list[i] ?? null);

/** Near enough to a spot, a secret or a waystone to use it. */
const REACH = 2.4;
/** How long gathering by hand takes. */
const GATHER_MS = 1100;

/** What F would do where you stand, besides talking and doors. */
type Find = { kind: 'spot'; spot: GatherSpot } | { kind: 'secret'; secret: SecretSpot } | { kind: 'way'; way: Waystone } | { kind: 'cache'; cache: CacheSpot } | { kind: 'glint' } | { kind: 'wanderer' };

function findKey(f: Find | null): string {
  if (!f) return '';
  if (f.kind === 'glint' || f.kind === 'wanderer') return f.kind;
  return f.kind === 'spot' ? `spot${f.spot.i}` : f.kind === 'secret' ? f.secret.id : f.kind === 'cache' ? `cache${f.cache.i}` : `way${f.way.to}`;
}

/** Minutes and seconds, as a clock shows them. */
function clock(sec: number): string {
  const s = Math.ceil(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Your own sect's hall in its alignment's colours, as the old sects' halls are in theirs. */
const OWN_HALL_COLOURS: Record<Alignment, { wall: string; pillar: string }> = {
  righteous: { wall: '#e4e2d6', pillar: '#2f5a8a' },
  neutral: { wall: '#e2e0cc', pillar: '#3f7a5c' },
  demonic: { wall: '#d8cfc4', pillar: '#7a1f22' },
};

export default function WalkMode({ onLeave, onGo, home = false }: {
  onLeave: () => void;
  onGo?: (page: 'sect' | 'martial') => void;
  /** Walking the sect you founded (Roadmap stage 3) rather than the region you stand in. */
  home?: boolean;
}) {
  const game = useGame();
  const s = game.state;
  const settings = useSettings();
  // The jian at your hip, on the sword path (sword.ts), and the key that draws it.
  const carries = carriesSword(s.player.activePath);
  const swordKeyRef = useRef({ code: settings.swordKey, carries });
  swordKeyRef.current = { code: settings.swordKey, carries };
  const regionId = home ? OWN_SECT_REGION : currentRegionId(s);
  // One walk per opening: the place cannot change while you are in it. Your sect is built from its
  // halls as they stand when you set out.
  const [site] = useState(() => (home ? ownSectSite(s) : siteFor(regionId)));
  // Who walks with you, as they were when you set out (followers.ts). Your Dao companion walks at
  // your side, so is not also standing about the town as a wanderer.
  const [followers] = useState(() => followersOf(s));
  const [people] = useState(() => {
    const all = home ? ownSectPeople(s, site) : peopleFor(site);
    const partner = followers.find((f) => f.kind === 'partner')?.castId;
    return partner ? { ...all, npcs: all.npcs.filter((n) => n.castId !== partner) } : all;
  });
  const town = SETTLEMENT_BY_REGION[regionId];
  // Where open water lies, once a walk: for the river's sound and the mist on it.
  const [water] = useState(() => waterPoints(site));
  const still = settings.reducedMotion;
  // One walk per opening: the region cannot change while you are in it (you cannot travel from here).
  const [walker] = useState(() => new Walker(site));
  // On the sword path: Four Currents Sword's four cuts, the guard, and the sword clips' timing.
  walker.swordsman = carries;
  // The sword clips' timing is the player's own model's (swordClips.ts).
  walker.timing = timingFor(`player-${s.player.gender === 'female' ? 'female' : 'male'}`);
  // Today's buried caches (data/caches.ts): somewhere new each day, clear of everything else here.
  // Your own sect's grounds have none: nobody buries things in their own courtyard.
  const [caches] = useState<CacheSpot[]>(() =>
    home
      ? []
      : placeCaches(regionId, Math.floor(s.time.worldSec / DAY_REAL_SEC), site.land, site.solids, [
          ...site.spots.map((p) => ({ x: p.x, z: p.z, r: 8 })),
          ...site.secrets.map((p) => ({ x: p.x, z: p.z, r: 12 })),
          ...site.landmarks.map((p) => ({ x: p.x, z: p.z, r: 14 })),
          ...site.doors.map((p) => ({ x: p.x, z: p.z, r: 12 })),
          { x: site.spawn.x, z: site.spawn.z, r: 24 },
        ]),
  );
  const [cacheHint, setCacheHint] = useState<string | null>(null);
  const cacheHintRef = useRef<string | null>(null);
  // What the walk holds for those who go looking (roadmap stage 46): today's glint and today's
  // traveller, each somewhere of its own clear of the caches, and the hidden places a map marked.
  const [wildsAt] = useState(() => {
    if (home) return { glint: null, wanderer: null };
    const day = Math.floor(s.time.worldSec / DAY_REAL_SEC);
    const keep = [
      ...site.spots.map((p) => ({ x: p.x, z: p.z, r: 8 })),
      ...site.secrets.map((p) => ({ x: p.x, z: p.z, r: 12 })),
      ...site.landmarks.map((p) => ({ x: p.x, z: p.z, r: 14 })),
      ...site.doors.map((p) => ({ x: p.x, z: p.z, r: 12 })),
      ...caches.map((c) => ({ x: c.x, z: c.z, r: 10 })),
      ...hiddenLayout(site).map((h) => ({ x: h.x, z: h.z, r: h.r + 6 })),
      { x: site.spawn.x, z: site.spawn.z, r: 30 },
    ];
    const glint = glintToday(s, regionId) ? (placeCaches(regionId, day + 100_003, site.land, site.solids, keep)[0] ?? null) : null;
    const wanderer = wandererToday(s, regionId) ? (placeCaches(regionId, day + 200_003, site.land, site.solids, [...keep, ...(glint ? [{ x: glint.x, z: glint.z, r: 20 }] : [])])[0] ?? null) : null;
    return { glint, wanderer };
  });
  // Rebuilt only when a map marks another, not on every frame's render.
  const revealedKey = s.roads.revealed.join(',');
  const shownHidden = useMemo(() => hiddenLayout(site).filter((h) => revealedKey.split(',').includes(h.id)), [site, revealedKey]);
  useEffect(() => walker.setHidden(shownHidden), [walker, shownHidden]);
  const [hiddenFound, setHiddenFound] = useState<string | null>(null);
  const [meeting, setMeeting] = useState<number | null>(null);
  const [wildsHint, setWildsHint] = useState<string | null>(null);
  const wildsHintRef = useRef<string | null>(null);
  // The hunt (M19.6): the region's herds, and what you would strike.
  const [field] = useState(
    () =>
      new HuntField(site, (x, z, r = 0.6) =>
        Math.hypot(x, z) > WALK_RADIUS - 2 || (!!site.land.lava && heightAt(site.land, x, z) < site.land.waterLevel + 0.1) || inWall(x, z, walker.ground.solids!, r) || inTrunk(x, z, walker.ground.trunks),
      ),
  );
  // A raid on the road to your gate (Roadmap stage 3): walking out to your sect is going down to meet
  // it, and its party comes up the road. When the engine says it is over, they go.
  const [raidFrom] = useState(() => (home ? s.ownSect.raid?.from ?? null : null));
  useEffect(() => {
    if (!home || field.party || !game.meetRaid()) return;
    const r = game.state.ownSect.raid;
    if (!r) return;
    field.bringRaid(newRaidParty({
      party: r.party,
      cut: r.cut,
      names: (i) => raiderDef(game, r, i).name,
      hp: (i) => raiderDef(game, r, i).hp,
      gate: { x: 0, z: RAID_GATE_Z },
      road: { x: 0, z: RAID_ROAD_Z },
      firstUid: 9_000_001,
      seed: Math.floor(r.dueAt),
    }), () => !game.state.ownSect.raid);
  }, [home, game, field]);
  // For the end-to-end tests and for looking round a place while building it: the walker itself.
  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') Object.assign(window, { __walker: walker, __people: people, __hunt: field, __caches: caches, __wilds: wildsAt });
  }, [walker, people, field, caches, wildsAt]);
  // The place you are standing by, if any: named at the bottom of the screen.
  const [by, setBy] = useState<Place | null>(null);
  const byRef = useRef<Place | null>(null);
  // The door you are standing at, and the one you have gone through.
  const [door, setDoor] = useState<Door | null>(null);
  const doorRef = useRef<Door | null>(null);
  const [inside, setInside] = useState<Door | null>(null);
  // Through a building's door is the building itself (InteriorMode.tsx), its keeper behind the
  // counter; what the venue sells opens from them (`serving`). A market is stalls in the street, so
  // its wares open at once.
  const [serving, setServing] = useState(false);
  const indoors: IndoorVenue | null = inside?.venue && inside.venue !== 'market' && town ? inside.venue : null;
  // A sect's door is its main hall: its head before the screen, its elders, rivals and disciples in.
  const sectHall = inside?.sect ?? null;
  // Your own sect's main hall: your disciples inside, the most senior at the dais.
  const ownHall = !!inside?.home;
  const building = !!indoors || !!sectHall || ownHall;
  const [folkInside] = useState(() => people.npcs.filter((n) => n.kind === 'townsfolk'));
  // Who you are standing by, and who you are talking to.
  const [npc, setNpc] = useState<Npc | null>(null);
  const npcRef = useRef<Npc | null>(null);
  const [talking, setTalking] = useState<Npc | null>(null);
  // What else is here to use (M19.5), and what is open: a road's sheet, a secret found, the map.
  const [find, setFind] = useState<Find | null>(null);
  const findRef = useRef<Find | null>(null);
  const [reading, setReading] = useState<Waystone | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  // The corner map reads where you are a few times a second (ExploreSheets.tsx, MiniMap).
  const readMover = useCallback(() => walker.mover, [walker]);
  const [landmark, setLandmark] = useState<string | null>(null);
  const [gathering, setGathering] = useState<GatherSpot | null>(null);
  const [gathered, setGathered] = useState<string | null>(null);
  // On a phone (PhoneHud.tsx): the card's details unfolded, and the menu beside the corner map open.
  const [cardOpen, setCardOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // A computer's list of controls, folded behind one button in the corner (DeskHud.tsx): ? opens it.
  const [helpOpen, setHelpOpen] = useState(false);
  const menuId = useId();
  // What the walk waits for before it is shown (entry.ts), behind the loading scroll; until then
  // nothing moves and nothing can be pressed. With no WebGL there is nothing to wait for.
  const [entry] = useState(() => new EntryWatch());
  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') Object.assign(window, { __entry: entry });
  }, [entry]);
  const [webgl, setWebgl] = useState(true);
  const revealed = useSyncExternalStore(entry.subscribe, () => entry.state().phase === 'shown');
  const shown = revealed || !webgl;
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const hold = useContext(LoadingHold);
  // For the tests: no figure to find once the walk is left, until the next one is shown.
  useEffect(
    () => () => {
      if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') delete (window as unknown as { __walk?: Mover }).__walk;
    },
    [],
  );
  useLayoutEffect(() => {
    if (!hold) return;
    const send = () => hold(webgl ? { ...entry.state(), retry: () => entry.retry() } : null);
    send();
    const off = entry.subscribe(send);
    return () => {
      off();
      hold(null);
    };
  }, [hold, entry, webgl]);
  // Anything open over the scene (a venue, a conversation, a sheet, the phone's menu) has the keyboard.
  const busy = !shown || !!inside || !!talking || !!reading || !!opened || mapOpen || !!gathering || meeting !== null || menuOpen;
  const insideRef = useRef(false);
  insideRef.current = busy;
  const down = useRef(new Set<string>());
  const dialog = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const helpId = useId();
  // A finger rather than a mouse: the thumbstick and buttons (M19.8).
  const touch = useFingers();
  // The lightest drawing is the lighter one with still less in it.
  const bare = settings.bareWalk;
  // The lighter drawing the walk took on by itself to stay smooth (smooth.ts): for this visit only,
  // so the player's own setting is never written over.
  const [easedLight, setEasedLight] = useState(false);
  const light = settings.lightWalk || bare || easedLight;
  // What the walk has given up and tried back this visit, kept across the scene's redraws.
  const smooth = useRef<SmoothMemory>({ given: [], triedBack: [] });
  const stats = playerStats(s, game.mods());
  const [target, setTarget] = useState<{ uid: number; monsterId: string; hp: number; maxHp: number; name: string; rank: number } | null>(null);
  const targetRef = useRef<Foe | null>(null);
  const [fought, setFought] = useState<string | null>(null);
  // Said once, when the walk switches itself to the lighter drawing (smooth.ts).
  const [eased, setEased] = useState<string | null>(null);
  const easedOnce = useRef(false);
  const choseFull = useRef(false);
  // The extra sharpness of a high-density screen, until the walk finds it cannot afford it.
  const [sharp, setSharp] = useState(true);
  useEffect(() => {
    if (!eased) return;
    const t = setTimeout(() => setEased(null), 7000);
    return () => clearTimeout(t);
  }, [eased]);

  // The game behind is out of reach while you walk (see TribulationScene for why this comes first).
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;
    root.inert = true;
    return () => {
      root.inert = false;
    };
  }, []);
  // Heaven's lightning, faced in person (Roadmap stage 2): the storm is in the game's state.
  // A storm faced by hand is met on the Cultivation page, not here (ui/HandStorm.tsx).
  const storm = s.storm && !s.storm.byHand ? s.storm : null;
  // The storm's own count, courted or not (systems/tribulation.ts, stormBoltTotal).
  const stormTarget = storm?.target ?? -1;
  const stormTotal = useMemo(() => (stormTarget >= 0 ? game.stormTotal() : 0), [game, stormTarget]);
  // Under the storm the vitality that counts is the storm's: the game's own slow healing between
  // bolts does not carry into the next one (systems/tribulation.ts, strikeStorm).
  const hpShown = storm ? Math.min(storm.hp, s.player.hp) : s.player.hp;
  const canPlant = !!storm && !plantBlocker(s);
  const toRaise = storm ? treasuresToRaise(s).length : 0;
  const [stormNote, setStormNote] = useState<string | null>(null);
  const [leaveArmed, setLeaveArmed] = useState(false);
  // The raid at the gate, while it is on, and what was said of it.
  const raid = home ? s.ownSect.raid : null;
  const raidOn = !!raid && raid.endsAt !== null;
  const [raidNote, setRaidNote] = useState<string | null>(null);
  // Walking away from a storm lets the rest strike in full: asked once, then done. Walking away from
  // a raid leaves the rest of it to the gate: asked once, too.
  const leave = () => {
    const r = game.state.ownSect.raid;
    if (home && r && r.endsAt !== null) {
      if (!leaveArmed) {
        setLeaveArmed(true);
        setRaidNote('Leave now and the gate meets the rest of them without you. Leave again to go.');
        return;
      }
      game.leaveRaid();
    }
    if (game.state.storm) {
      if (!leaveArmed) {
        setLeaveArmed(true);
        setStormNote('Leave now and every bolt still to come strikes in full. Leave again to go.');
        return;
      }
      game.abandonStorm();
    }
    onLeave();
  };
  const onBolt = (graze: boolean) => {
    const r = game.stormBolt(graze, { x: walker.mover.x, z: walker.mover.z });
    if (!r) return;
    const b = r.bolt;
    const extras = [b.inArray ? ' Your array takes some of it.' : '', b.talisman ? ' A warding talisman burns away.' : ''].join('');
    const hit = boltWords(graze, game.state.legacy.seasonal, fmtBar(b.damage));
    setStormNote(
      b.companion
        ? `${partnerDef(game.state)?.name ?? 'Your companion'} throws themself in front of the bolt and takes it.`
        : b.treasure && b.damage === 0
          ? `The ${b.treasure} drinks the bolt whole.`
          : b.damage === 0
            ? 'A figure in grey stands in the bolt’s path and takes it for you: the Sky-Sealing Monk keeps his word.'
            : `${b.treasure ? `The ${b.treasure} takes half of it. ` : ''}${hit}${extras}`,
    );
  };
  // Raised against the sky (Roadmap stage 2): your array, planted where you stand, and your treasures.
  const plant = () => {
    if (game.plantArray({ x: walker.mover.x, z: walker.mover.z })) setStormNote('Your array stands around you. Bolts that find you inside it are weaker: dodge within it.');
    else setStormNote(plantBlocker(game.state) ?? '');
  };
  const raise = () => {
    const name = game.raiseTreasure();
    setStormNote(name ? `You hold the ${name} up against the sky. It will meet the next bolt.` : 'You have no treasure left to raise.');
  };
  // For the keys: whether there is a storm overhead right now.
  const stormOn = useRef(false);
  stormOn.current = !!storm;
  const plantRef = useRef(plant);
  plantRef.current = plant;
  const raiseRef = useRef(raise);
  raiseRef.current = raise;
  useDialogFocus(dialog, leave, !busy);
  // Shown at last (it loaded inert, under the scroll): the scene takes focus, as it does on opening.
  useEffect(() => {
    if (!revealed || !hold) return;
    const root = dialog.current;
    if (root && !root.contains(document.activeElement)) root.querySelector<HTMLElement>('.walk-stage')?.focus();
  }, [revealed, hold]);

  // Inside a building the sword is put away (sword.ts), however you came in.
  useEffect(() => {
    if (inside) walker.sheatheNow();
  }, [inside, walker]);
  const enter = (d: Door | null) => {
    if (!d) return;
    // Stop where you stand: nothing is held while you are inside.
    down.current.clear();
    walker.hold({ forward: 0, right: 0, sprint: false, jump: false });
    setInside(d);
  };
  const talk = (n: Npc) => {
    down.current.clear();
    walker.hold({ forward: 0, right: 0, sprint: false, jump: false });
    setTalking(n);
  };
  const stop = () => {
    down.current.clear();
    walker.hold({ forward: 0, right: 0, sprint: false, jump: false });
  };
  // Anything that takes the controls away lets go of all of them: a sheet or the menu opening over
  // the scene, the phone turning, the page hidden. Nothing walks on, and no guard stays up, unheld.
  useEffect(() => {
    if (!busy) return;
    down.current.clear();
    walker.hold({ forward: 0, right: 0, sprint: false, jump: false });
    walker.guardUp();
  }, [busy, walker]);
  useEffect(() => {
    const letGo = () => {
      down.current.clear();
      walker.hold({ forward: 0, right: 0, sprint: false, jump: false });
      walker.guardUp();
    };
    const hidden = () => {
      if (document.hidden) letGo();
    };
    window.addEventListener('orientationchange', letGo);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('orientationchange', letGo);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [walker]);
  // Gathering by hand: a moment standing still, then what the spot gave. Leaving part-way through
  // gathers nothing.
  const gatherTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(gatherTimer.current), []);
  const gather = (spot: GatherSpot) => {
    if (spotBlocker(game.state, regionId, spot.i)) return;
    stop();
    setGathering(spot);
    gatherTimer.current = window.setTimeout(() => {
      const got = game.gatherSpot(regionId, spot.i);
      setGathering(null);
      setGathered(got ? `You gather ${got.map((g) => `${g.qty} ${ITEMS[g.itemId]?.name ?? g.itemId}`).join(', ') || 'nothing worth keeping'}.` : null);
    }, GATHER_MS);
  };
  // What the figure's body shows (playerActs.ts): kneeling while you gather, talking while you talk.
  useEffect(() => {
    walker.setBusy(talking || meeting !== null ? 'talk' : gathering ? 'gather' : null);
  }, [talking, meeting, gathering, walker]);
  const actOn = (f: Find) => {
    if (f.kind === 'glint') {
      stop();
      walker.setBusy('lift');
      const got = game.pickGlint(regionId);
      if (got) setGathered(`You pick up what glints in the grass: ${ITEMS[got]?.name ?? got}. Read it from your Storage Ring.`);
      return;
    }
    if (f.kind === 'wanderer') {
      stop();
      const uid = game.meetWanderer(regionId);
      if (uid !== null) setMeeting(uid);
      return;
    }
    if (f.kind === 'spot') gather(f.spot);
    else if (f.kind === 'cache') {
      stop();
      walker.setBusy('lift');
      const got = game.digCache(regionId, f.cache.i);
      if (got) setGathered(`You dig up a buried cache: ${got.map((g) => `${g.qty} ${ITEMS[g.itemId]?.name ?? g.itemId}`).join(', ')}.`);
    }
    else if (f.kind === 'secret') {
      if (game.claimSecret(f.secret.id)) {
        stop();
        setOpened(f.secret.id);
      }
    } else {
      stop();
      setReading(f.way);
    }
  };
  // A strike, or a burst: rolled by the engine, landed on whatever is in reach.
  // What a fight looks like (CombatFx.tsx): your element's colour, an art's own where it has one.
  const myColor = ELEMENT_COLOR[MANUALS[s.player.manual]?.element ?? 'metal'] ?? ELEMENT_COLOR.metal;
  const sparkAt = (f: Foe, color: string = myColor) => walker.addFx('spark', f.x, f.z, sizeOf(f).height * 0.6, 0, color);
  // A foe struck down: what it left, said once.
  const felled = (t: Foe) => {
    const raider = t.raider;
    if (raider !== undefined) {
      const got = game.raidCut(raider);
      if (got) setFought(`${t.name ?? 'The raider'} falls: ${fmtBar(got.stones)} spirit stones.${got.left ? ` ${got.left} still stand.` : ''}`);
      return;
    }
    const got = game.huntKill(t.monsterId);
    const name = MONSTERS[t.monsterId]?.name ?? 'It';
    if (got) setFought(`${name} falls: ${[`${fmtBar(got.stones)} spirit stones`, ...got.items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`)].join(', ')}.`);
  };
  // A strike, or a burst: rolled by the engine, landed on whatever is in reach. Strikes in quick
  // succession run through the combo's three cuts; a burst is the heavy blow (moves.ts).
  const strike = (burst: boolean) => {
    if (field.wait(burst) > 0 || walker.pending) return;
    const t = targetRef.current;
    const swing = () => {
      const m = walker.mover;
      // A swordsman's trail is drawn when the blade gets there in its clip (swordClips.ts), not
      // when the key is pressed; the blow itself was rolled the moment it was asked for.
      if (burst) {
        walker.heavy(t);
        walker.addFxLater(carries ? hitAfter(walker.move, walker.timing) : 0, 'heavy', m.x, m.z, 0, walker.mover.facing, myColor);
        playSfx('slash', 0.7);
      } else {
        walker.strike(t);
        const mv = walker.move;
        const combo = mv?.combo ?? 0;
        const colour = walker.flowing ? FORM_COLOUR.water : myColor;
        const after = carries ? hitAfter(mv, walker.timing) : 0;
        // Four Currents' last cut is a thrust: a straight streak, not an arc.
        if (mv?.kind === 'strike' && combo === 3) walker.addFxLater(after, 'streak', m.x, m.z, 0, walker.mover.facing, colour);
        else walker.addFxLater(after, 'arc', m.x, m.z, 0, walker.mover.facing, colour, mv?.kind === 'riposte' ? 1 : combo % 3);
        // Each cut of the combo rings a little differently.
        playSfx('slash', [1, 1.12, 0.9, 1.25][combo % 4]);
      }
    };
    // The sword path: the press is taken now and its move begins, drawing first if the sword is
    // at the belt; the blow lands when the blade gets there (walker.ts, schedule; landStrike below).
    if (carries) {
      if (burst && game.state.player.qi < burstCost(game)) {
        setFought(`A burst needs ${burstCost(game)} qi.`);
        return;
      }
      swing();
      field.hold(burst, walker.schedule(burst ? 'burst' : 'strike', t));
      return;
    }
    if (!t) {
      swing();
      playSfx('whoosh');
      return;
    }
    const raider = t.raider;
    const r = raider !== undefined ? game.raidStrike(raider, burst) : game.huntStrike(t.monsterId, burst);
    if (!r) {
      if (burst) setFought(`A burst needs ${burstCost(game)} qi.`);
      return;
    }
    swing();
    if (r.hit) {
      sparkAt(t);
      playSfx(r.crit ? 'crit' : 'impact', burst ? 0.8 : 1);
    } else playSfx('whoosh');
    if (field.dealt(t, r, burst)) {
      playSfx('kill');
      felled(t);
    }
  };
  // A swordsman's Strike or burst comes due: rolled now by the engine against what it was aimed at,
  // if that is still standing.
  const landStrike = (t: Foe | null, burst: boolean) => {
    if (!t || t.mode === 'dead') {
      playSfx('whoosh');
      return;
    }
    const raider = t.raider;
    const r = raider !== undefined ? game.raidStrike(raider, burst) : game.huntStrike(t.monsterId, burst);
    if (!r) {
      if (burst) setFought(`A burst needs ${burstCost(game)} qi.`);
      return;
    }
    if (r.hit) {
      sparkAt(t);
      playSfx(r.crit ? 'crit' : 'impact', burst ? 0.8 : 1);
    } else playSfx('whoosh');
    if (field.dealt(t, r, burst, false)) {
      playSfx('kill');
      felled(t);
    }
  };
  // An art from your belt, by its slot (keys 1 to 4): at what is in reach, or at nothing for one
  // that only heals or strengthens you. Paid and rolled by the engine (systems/hunt.ts).
  const art = (slot: number) => {
    const tech = beltArt(game.state, slot);
    if (!tech || walker.pending) return;
    const wait = field.artWait(tech.id);
    if (wait > 0) {
      setFought(`${tech.name} is ready again in ${Math.ceil(wait)}s.`);
      return;
    }
    const t = tech.damageMult ? targetRef.current : null;
    // A sword art with a form of its own (swordForms.ts) is a swordsman's move: checked now, begun
    // now (drawing first from the belt), paid and rolled when its blade gets there (landArt).
    const form = carries ? FORM_OF[tech.id] : undefined;
    if (form === 'crescent' || form === 'thrust') {
      const why = artBlocker(game, slot, t ? (MONSTERS[t.monsterId] ?? null) : null);
      if (why && !(t && why === 'Nothing in reach.')) {
        setFought(why === 'Nothing in reach.' ? `${tech.name}: nothing in reach.` : why);
        return;
      }
      walker.cast(t, form, still);
      walker.schedule('art', t, slot);
      const color = tech.element ? (ELEMENT_COLOR[tech.element] ?? myColor) : myColor;
      const me = walker.mover;
      const lead = hitAfter(walker.move, walker.timing);
      for (const f of formFx(form, !!t, walker.timing)) {
        const at = f.at === 'target' && t ? t : me;
        walker.addFxLater(lead || f.after, f.kind, at.x, at.z, 0, f.at === 'target' && t ? Math.atan2(me.x - t.x, me.z - t.z) : me.facing, f.colour ?? color);
      }
      return;
    }
    const at = t ? (t.raider !== undefined ? { raider: t.raider } : { monsterId: t.monsterId }) : null;
    const done = game.castArt(slot, at);
    if (!done) {
      // What stops it: the cost (qi, vitality, flags), or else nothing there to aim it at.
      const why = artBlocker(game, slot, null);
      setFought(!why || why === 'Nothing in reach.' ? `${tech.name}: nothing in reach.` : why);
      return;
    }
    const color = tech.element ? (ELEMENT_COLOR[tech.element] ?? myColor) : myColor;
    walker.cast(t, form, still);
    const element = tech.element ?? MANUALS[game.state.player.manual]?.element;
    playSfx('spell', element && element in ELEMENT_PITCH ? ELEMENT_PITCH[element as keyof typeof ELEMENT_PITCH] : 1);
    if (done.blows.some((b) => b.crit)) playSfx('crit');
    const where = t ?? walker.mover;
    if (form) {
      const me = walker.mover;
      for (const f of formFx(form, !!t, walker.timing)) {
        const at = f.at === 'target' && t ? t : me;
        walker.addFxLater(f.after, f.kind, at.x, at.z, 0, f.at === 'target' && t ? Math.atan2(me.x - t.x, me.z - t.z) : me.facing, f.colour ?? color);
      }
    } else walker.addFx('cast', where.x, where.z, 0, 0, color);
    if (t && done.blows.some((b) => b.hit)) sparkAt(t, color);
    const killed = field.artHit(t, done, artCooldown(game.state, tech));
    setFought(`${tech.name}${done.healed > 0 ? `: +${fmtBar(done.healed)} vitality` : done.blows.length ? '' : '.'}`);
    if (t && killed) {
      playSfx('kill');
      felled(t);
    }
  };
  const artRef = useRef(art);
  artRef.current = art;
  // A sword art comes due: paid and rolled now, at what it was aimed at if that still stands.
  const landArt = (slot: number, t: Foe | null) => {
    const tech = beltArt(game.state, slot);
    if (!tech) return;
    const alive = t && t.mode !== 'dead' ? t : null;
    const at = alive ? (alive.raider !== undefined ? { raider: alive.raider } : { monsterId: alive.monsterId }) : null;
    const done = game.castArt(slot, at);
    if (!done) {
      const why = artBlocker(game, slot, null);
      setFought(!why || why === 'Nothing in reach.' ? `${tech.name}: nothing in reach.` : why);
      return;
    }
    const color = tech.element ? (ELEMENT_COLOR[tech.element] ?? myColor) : myColor;
    const element = tech.element ?? MANUALS[game.state.player.manual]?.element;
    playSfx('spell', element && element in ELEMENT_PITCH ? ELEMENT_PITCH[element as keyof typeof ELEMENT_PITCH] : 1);
    if (done.blows.some((b) => b.crit)) playSfx('crit');
    if (alive && done.blows.some((b) => b.hit)) sparkAt(alive, color);
    const killed = field.artHit(alive, done, artCooldown(game.state, tech));
    setFought(`${tech.name}${done.healed > 0 ? `: +${fmtBar(done.healed)} vitality` : done.blows.length ? '' : '.'}`);
    if (alive && killed) {
      playSfx('kill');
      felled(alive);
    }
  };
  const landRef = useRef({ landStrike, landArt });
  landRef.current = { landStrike, landArt };
  // The walker lands a swordsman's blows when they come due (walker.ts, schedule).
  walker.landBlow = (b) => {
    const t = b.target as Foe | null;
    if (b.kind === 'art') landRef.current.landArt(b.slot ?? 0, t);
    else landRef.current.landStrike(t, b.kind === 'burst');
  };
  // A roll (L, or Roll on a phone): out of the way, faster than walking, and a blow lands on nothing.
  const roll = () => {
    const m = walker.mover;
    if (walker.dodge()) {
      walker.addFx('dust', m.x, m.z, 0, 0, ELEMENT_COLOR.earth);
      playSfx('roll');
    }
  };
  const rollRef = useRef(roll);
  rollRef.current = roll;
  const strikeRef = useRef(strike);
  strikeRef.current = strike;
  // A monster's swing came down: dodged if you had stepped away, rolled against you if not.
  const onSwing = (e: HerdEvent) => {
    const me = walker.mover;
    // Out of reach, or in the middle of a roll: it comes down on nothing.
    if (!e.lands || walker.dodging) {
      field.took(me, null, true);
      playSfx('whoosh');
      return;
    }
    // Returning Mirror: a guard raised just before the blow parries it; one held too long is beaten down.
    if (walker.guard.up) {
      if (walker.meetBlow() === 'parried') {
        field.parried(me);
        const f = walker.mover.facing;
        walker.addFx('spark', me.x + Math.sin(f) * 0.7, me.z + Math.cos(f) * 0.7, 1.6, f, '#f4f6ff');
        playSfx('impact', 1.7);
        return;
      }
      setFought('Too soon: the blow beats your guard down. Raise it as the blow comes.');
    }
    walker.flinch();
    playSfx('hurt');
    if (e.raider !== undefined) {
      const r = game.raidStruck(e.raider);
      if (!r) return;
      field.took(me, r, false);
      if (r.fell) {
        walker.home();
        setFought('The raiders drive you back from the gate. It meets the rest without you.');
      }
      return;
    }
    const r = game.huntStruck(e.monsterId, `${e.monsterId}#${e.uid}`);
    field.took(me, r, false);
    if (r?.fell) {
      field.calm();
      walker.home();
      setFought(`${MONSTERS[e.monsterId]?.name ?? 'Something'} drives you off. You come to where you arrived.`);
    }
  };

  // F: talk to whoever you are standing by (unless they are only passing a door you are at), or
  // else go in at the door, or else use whatever is here to find.
  const act = () => {
    if (game.state.storm) {
      setStormNote('Not with heaven overhead. Keep out from under the marks until the storm passes.');
      return;
    }
    if (talkFirst(npcRef.current, !!doorRef.current)) talk(npcRef.current!);
    else if (doorRef.current) enter(doorRef.current);
    else if (findRef.current) actOn(findRef.current);
  };
  const enterRef = useRef(act);
  enterRef.current = act;
  const mapRef = useRef(() => setMapOpen(true));

  // R: up onto the biggest beast with you, or down again (riding.ts).
  const [mount] = useState(() => mountFor(followers, (species) => !!beastModelFor(species)));
  const [riding, setRiding] = useState(false);
  const throwsSeen = useRef(0);
  const ride = () => {
    if (game.state.storm && !walker.riding) {
      setFought('Not with heaven overhead: you meet the storm on your own feet.');
      return;
    }
    if (walker.riding) {
      walker.dismount();
      setRiding(false);
      setFought('You get down.');
    } else if (mount) {
      walker.mount(mount);
      setRiding(true);
      setFought(`You climb onto your ${mount.name}. ${touch ? 'Dismount' : 'R'} to get down.`);
    } else setFought(noMountReason(followers));
  };
  const rideRef = useRef(ride);
  rideRef.current = ride;

  // Whether the phone's cluster is in a fight (touchHud.ts): read from the hunt itself a few times a
  // second, as the battle advice is, since a beast's turn to attack lives there and not in the game.
  const [fighting, setFighting] = useState(false);
  const fightSigns = useRef({ storm: false, raid: false });
  fightSigns.current = { storm: !!storm, raid: raidOn };
  useEffect(() => {
    if (!touch) return;
    let last = -Infinity;
    const id = window.setInterval(() => {
      const foe = field.target(walker.mover);
      const engaged = !!foe && foe.mode !== 'dead' && foe.mode !== 'roam' && foe.mode !== 'home';
      const r = inFight(performance.now() / 1000, { target: engaged, threatened: walker.threatened, ...fightSigns.current }, last);
      last = r.lastSign;
      setFighting(r.fighting);
    }, 200);
    return () => window.clearInterval(id);
  }, [touch, field, walker]);

  // Keys held, read by the scene every frame. Held keys are cleared if the window loses focus, so
  // the figure never walks off on its own after an alt-tab.
  useEffect(() => {
    const apply = () => {
      const d = down.current;
      const has = (want: string) => [...d].some((k) => KEYS[k] === want);
      walker.hold({
        forward: (has('forward') ? 1 : 0) - (has('back') ? 1 : 0),
        right: (has('right') ? 1 : 0) - (has('left') ? 1 : 0),
        sprint: has('sprint'),
        jump: has('jump'),
      });
    };
    const onDown = (e: KeyboardEvent) => {
      // Inside a venue, the keys are the venue's.
      if (insideRef.current) return;
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest('input, textarea, select, [contenteditable="true"]')) return;
      // Space and Enter on a focused button still press it, and so on a fold's heading (the list of
      // controls on a touch screen) or a link; the walking keys work whatever has focus.
      const onButton = !!pressable(t);
      if ((e.code === 'KeyF' || e.code === 'Enter') && !onButton && (doorRef.current || npcRef.current || findRef.current)) {
        e.preventDefault();
        enterRef.current();
        return;
      }
      if (e.code === 'KeyJ' || e.code === 'KeyK') {
        e.preventDefault();
        if (!e.repeat) strikeRef.current(e.code === 'KeyK');
        return;
      }
      if ((e.code === 'Digit1' || e.code === 'Digit2') && stormOn.current) {
        e.preventDefault();
        if (!e.repeat) (e.code === 'Digit1' ? plantRef : raiseRef).current();
        return;
      }
      // The arts on your belt: 1 to 4 (with heaven overhead, 1 and 2 are the storm's).
      const slot = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code);
      if (slot >= 0) {
        e.preventDefault();
        if (!e.repeat) artRef.current(slot);
        return;
      }
      if (e.code === 'KeyL') {
        e.preventDefault();
        if (!e.repeat) rollRef.current();
        return;
      }
      // Returning Mirror's guard (walker.ts): up while I is held, on the sword path.
      if (e.code === 'KeyI') {
        e.preventDefault();
        if (!e.repeat && swordKeyRef.current.carries) walker.guardDown();
        return;
      }
      // Draw or sheathe the sword (sword.ts): on the sword path, by the key set in Settings.
      if (e.code === swordKeyRef.current.code) {
        e.preventDefault();
        if (!e.repeat && swordKeyRef.current.carries) walker.toggleSword();
        return;
      }
      if (e.code === 'KeyR') {
        e.preventDefault();
        if (!e.repeat) rideRef.current();
        return;
      }
      if (e.key === '?') {
        e.preventDefault();
        if (!e.repeat) setHelpOpen((o) => !o);
        return;
      }
      if (e.code === 'KeyM') {
        e.preventDefault();
        down.current.clear();
        apply();
        mapRef.current();
        return;
      }
      const role = KEYS[e.code];
      if (!role) return;
      if (onButton && (e.code === 'Space' || e.code === 'Enter')) return;
      e.preventDefault();
      down.current.add(e.code);
      apply();
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyI') walker.guardUp();
      down.current.delete(e.code);
      apply();
    };
    const clear = () => {
      down.current.clear();
      walker.guardUp();
      apply();
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', clear);
    // Q and E turn the camera for anybody not using a mouse.
    let raf = 0;
    let last = performance.now();
    const turn = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = down.current;
      const q = [...d].some((k) => KEYS[k] === 'turnLeft');
      const e = [...d].some((k) => KEYS[k] === 'turnRight');
      if (q !== e) walker.turn((q ? 1 : -1) * 2.2 * dt);
      raf = requestAnimationFrame(turn);
    };
    raf = requestAnimationFrame(turn);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', clear);
      cancelAnimationFrame(raf);
    };
  }, [walker]);

  // Drag to turn the camera, the wheel to bring it closer or further.
  const drag = useRef<{ x: number; y: number } | null>(null);
  // A click that did not drag is a strike (M19.6).
  const press = useRef<{ x: number; y: number; at: number } | null>(null);
  // Fingers on the scene (M19.8): one turns the camera, two pinch it nearer or further.
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const spread = () => {
    const [a, b] = [...fingers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (!shownRef.current) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    drag.current = { x: e.clientX, y: e.clientY };
    // A second finger makes it a pinch, not a tap.
    press.current = e.button === 0 && fingers.current.size === 1 ? { x: e.clientX, y: e.clientY, at: performance.now() } : null;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    (e.currentTarget as HTMLElement).focus();
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (fingers.current.has(e.pointerId) && fingers.current.size === 2) {
      const before = spread();
      fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      walker.zoom(pinchZoom(before, spread()));
      return;
    }
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    walker.turn(-dx * 0.006, dy * 0.005);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    fingers.current.delete(e.pointerId);
    drag.current = null;
    const p = press.current;
    press.current = null;
    if (p && e.type === 'pointerup' && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 6 && performance.now() - p.at < 350 && !insideRef.current) strike(false);
  };
  const onWheel = (e: React.WheelEvent) => {
    walker.zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1);
  };

  // For the end-to-end tests only: where the figure is.
  const onMove = (m: Mover) => {
    // Only once the walk is shown: the tests wait for it, as a player does.
    if ((import.meta.env.DEV || import.meta.env.MODE === 'a11y') && shownRef.current) (window as unknown as { __walk: Mover }).__walk = m;
    // Put down by a fight (a beast coming for you, or your own strike): say so, once.
    if (riding && !walker.riding) {
      setRiding(false);
      if (walker.throws !== throwsSeen.current) setFought('Something comes for you: you leap down to meet it.');
    }
    throwsSeen.current = walker.throws;
    // Where two places overlap (the market square runs up to the auction house's door), the one
    // you are most nearly in the middle of.
    let near: Place | null = null;
    let best = 1;
    for (const p of site.places) {
      const k = Math.hypot(p.x - m.x, p.z - m.z) / p.r;
      if (k < best) {
        best = k;
        near = p;
      }
    }
    if (near !== byRef.current) {
      byRef.current = near;
      setBy(near);
    }
    const at = site.doors.find((d) => Math.hypot(d.x - m.x, d.z - m.z) < d.r) ?? null;
    if (at !== doorRef.current) {
      doorRef.current = at;
      setDoor(at);
    }
    // What else is here: a secret not yet found, a spot, a waystone.
    const within = (p: { x: number; z: number }, r = REACH) => Math.hypot(p.x - m.x, p.z - m.z) < r;
    const secret = site.secrets.find((x) => within(x) && !hasFoundSecret(game.state, x.id));
    const spot = site.spots.find((x) => within(x));
    const way = site.waystones.find((w) => within(w, w.r));
    const cache = caches.find((c) => within(c) && !isDug(game.state, regionId, c.i));
    const glint = !!wildsAt.glint && within(wildsAt.glint) && glintWaiting(game.state, regionId);
    const wanderer = !!wildsAt.wanderer && within(wildsAt.wanderer, REACH + 1.2) && wandererWaiting(game.state, regionId);
    const f: Find | null = wanderer
      ? { kind: 'wanderer' }
      : glint
        ? { kind: 'glint' }
        : secret
          ? { kind: 'secret', secret }
          : cache
            ? { kind: 'cache', cache }
            : spot
              ? { kind: 'spot', spot }
              : way
                ? { kind: 'way', way }
                : null;
    // What else this land holds today, in words for the top bar: a hidden place the map marked,
    // which way; a glint; a traveller.
    const marked = hiddenLayout(site).filter((h) => hiddenPlaceShown(game.state, h.id) && !game.state.roads.found.includes(h.id));
    for (const h of marked) if (within(h, h.r)) { if (game.reachHiddenPlace(h.id)) setHiddenFound(h.id); }
    const nextMarked = marked.find((h) => !game.state.roads.found.includes(h.id));
    const parts = [
      nextMarked ? `🧭 The map marks ${nextMarked.name}, ${bearingWords(m.x, m.z, nextMarked.x, nextMarked.z)}` : null,
      wildsAt.glint && glintWaiting(game.state, regionId) ? '✨ Something glints in these wilds today' : null,
      wildsAt.wanderer && wandererWaiting(game.state, regionId) ? '🏮 A traveller is out in these wilds today' : null,
    ].filter(Boolean);
    const wild = parts.length ? parts.join(' · ') : null;
    if (wild !== wildsHintRef.current) {
      wildsHintRef.current = wild;
      setWildsHint(wild);
    }
    // Which way the nearest cache still buried lies, in words, for the top bar.
    if (caches.length) {
      const left = caches.filter((c) => !isDug(game.state, regionId, c.i));
      const nearest = left.reduce<CacheSpot | null>((b, c) => (!b || Math.hypot(c.x - m.x, c.z - m.z) < Math.hypot(b.x - m.x, b.z - m.z) ? c : b), null);
      const hint = nearest
        ? `${left.length} buried ${left.length === 1 ? 'cache' : 'caches'} here today, the nearest ${bearingWords(m.x, m.z, nearest.x, nearest.z)}`
        : 'Every cache here is dug up for today';
      if (hint !== cacheHintRef.current) {
        cacheHintRef.current = hint;
        setCacheHint(hint);
      }
    }
    if (findKey(f) !== findKey(findRef.current)) {
      findRef.current = f;
      setFind(f);
    }
    // Walking onto a landmark finds it, the first time.
    for (const l of site.landmarks) {
      if (within(l, l.r) && !hasFoundLandmark(game.state, l.id) && game.reachLandmark(l.id)) setLandmark(l.id);
    }
  };

  const place = home ? s.ownSect.name : town ? `${town.name}, ${regionName(regionId)}` : regionName(regionId);
  const title = home ? s.ownSect.name : town ? town.name : regionName(regionId);

  // What the phone's contextual button can do where you stand (TouchControls.tsx), the likeliest
  // first, in the order F chooses (act): somebody to talk to, a door, a find. Then the saddle. With
  // heaven overhead, only getting down.
  const options: ContextOption[] = [];
  if (!storm) {
    const talkOpt = npc ? { key: `talk:${npc.id}`, verb: 'Talk', label: `Talk to ${npc.name}`, target: npc.name, run: () => talk(npc) } : null;
    const doorOpt = door
      ? { key: `door:${door.name}`, verb: door.teleport ? 'Use' : 'Enter', label: `${door.teleport ? 'Use' : 'Enter'} ${door.name}`, target: door.name, run: () => enter(door) }
      : null;
    const first = talkOpt && talkFirst(npc, !!door) ? [talkOpt, doorOpt] : [doorOpt, talkOpt];
    for (const o of first) if (o) options.push(o);
    if (find && !(find.kind === 'spot' && spotBlocker(s, regionId, find.spot.i))) {
      const use = () => actOn(find);
      const key = `find:${findKey(find)}`;
      if (find.kind === 'spot') {
        const name = SKILL_ACTIONS[find.spot.actionId]?.name ?? 'it';
        const verb = gatherVerb(find.spot.kind);
        options.push({ key, verb, label: `${verb} ${name}`, target: name, run: use });
      } else if (find.kind === 'glint') options.push({ key, verb: 'Pick up', label: 'Pick up what glints', target: 'What glints', run: use });
      else if (find.kind === 'wanderer') options.push({ key, verb: 'Speak', label: 'Speak with the traveller', target: 'Traveller', run: use });
      else if (find.kind === 'cache') options.push({ key, verb: 'Dig', label: 'Dig up the buried cache', target: 'Buried cache', run: use });
      else if (find.kind === 'secret') {
        const phrase = SEARCH_VERB[SECRET_BY_ID[find.secret.id].kind];
        options.push({ key, verb: firstWord(phrase), label: phrase, target: phrase.slice(firstWord(phrase).length + 1).replace(/^./, (c) => c.toUpperCase()), run: use });
      } else options.push({ key, verb: 'Read', label: `Read the waystone: to ${regionName(find.way.to)}`, target: `To ${regionName(find.way.to)}`, run: use });
    }
  }
  if (mount && (riding || !storm)) {
    options.push(
      riding
        ? { key: 'dismount', verb: 'Dismount', label: `Get down from your ${mount.name}`, target: mount.name, run: ride }
        : { key: 'ride', verb: 'Ride', label: `Ride your ${mount.name}`, target: mount.name, run: ride },
    );
  }
  // A spot that cannot be picked yet says why, where the prompt would be.
  const blocked = find?.kind === 'spot' ? spotBlocker(s, regionId, find.spot.i) : null;
  const blockedNote = find?.kind === 'spot' && blocked ? `${SKILL_ACTIONS[find.spot.actionId]?.name ?? 'It'}: ${blocked}` : null;
  // The arts on the belt, for the phone's belt: each with its painted icon, or its element's or path's.
  const marks = beltMarks([0, 1, 2, 3].map((i) => beltArt(s, i)?.name ?? null));
  const beltArts: (BeltArt | null)[] = [0, 1, 2, 3].map((i) => {
    const a = beltArt(s, i);
    if (!a) return null;
    return {
      id: a.id,
      name: a.name,
      wait: field.artWait(a.id),
      cooldown: artCooldown(s, a),
      icon: techniqueArt(a.id) ?? (a.element ? elementArt(a.element) : undefined) ?? pathArt(a.path),
      glyph: a.name[0],
      mark: marks[i] ?? '',
      role: roleOf(a),
    };
  });
  // Leave, as it means here (leave): walking out from under a storm or a raid is said before it is done.
  const leaveWords = s.storm
    ? { label: 'Leave the storm', hint: 'Every bolt still to come strikes in full.' }
    : home && raidOn
      ? { label: 'Leave the raid', hint: 'The gate meets the rest of them without you.' }
      : { label: 'Leave', hint: home ? 'Back to your sect.' : 'Back to the World page.' };
  // The hour and the weather (M19.7), from the game's own clock.
  const cal = calendar(s);
  const weather = weatherAt(regionId, Math.floor(s.time.worldSec / DAY_REAL_SEC), cal.hour, cal.season, site.land.seed);
  // Said on the phone's card even folded: the weather turned violent, little vitality left.
  const alerts = [weather.violent && !storm ? `${weather.label} today` : null, hpShown < stats.maxHp * 0.25 ? 'Vitality low' : null].filter((x): x is string => !!x);
  // The small life of the place (life.ts), by the hour, the season and the weather.
  const night = skyAt((s.time.worldSec % DAY_REAL_SEC) / DAY_REAL_SEC, site.land).night;
  // Mist lies on the water from dusk to dawn (thickest before first light), and in any mist.
  // In twentieths: the night deepens a hair every tick, and nobody can see a smaller step.
  const mist = Math.round(Math.min(1, night * 1.1 + (weather.kind === 'mist' ? 0.5 : 0)) * 20) / 20;
  const lifeNow = lifeAt(site, {
    night: Math.round(night * 20) / 20,
    season: cal.season,
    weather: storm ? 'storm' : weather.kind,
  });
  const lifeKey = JSON.stringify(lifeNow);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const life = useMemo(() => lifeNow, [lifeKey]);
  const sceneWeather = useMemo(
    () => (storm ? { kind: 'storm' as const, strength: 1, label: 'Heaven’s storm' } : weather),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [!!storm, weather.kind, weather.strength, weather.label],
  );
  const worldSec = useCallback(() => game.state.time.worldSec, [game]);
  const onNear = useCallback((n: Npc | null) => {
    npcRef.current = n;
    setNpc(n);
  }, []);
  const noLife = useMemo(() => [], []);
  // The sound of the place (walkSound.ts): footfalls by the ground underfoot, and its ambience,
  // each loop as loud as it is where you stand, eased as you move and as the day turns.
  const heard = useRef<{ kind: WeatherKind; strength: number }>(weather);
  heard.current = storm ? { kind: 'storm', strength: 1 } : weather;
  useEffect(() => {
    let last = { x: walker.mover.x, z: walker.mover.z };
    let travelled = 0;
    const steps = window.setInterval(() => {
      const m = walker.mover;
      const d = Math.hypot(m.x - last.x, m.z - last.z);
      last = { x: m.x, z: m.z };
      // In the saddle, in the air, mid-roll, or carried (driven off, a teleport): no footfall.
      if (walker.riding || !m.grounded || walker.dodging || d > 5) {
        travelled = 0;
        return;
      }
      travelled += d;
      if (travelled >= strideFor(Math.hypot(m.vx, m.vz))) {
        travelled = 0;
        playStep(surfaceAt(site, m.x, m.z));
      }
    }, 50);
    const place = () => {
      const w = heard.current;
      const night = skyAt((game.state.time.worldSec % DAY_REAL_SEC) / DAY_REAL_SEC, site.land).night;
      ambience.set(ambienceLevels(site, walker.mover, { night, weather: w.kind, strength: w.strength, water }));
    };
    place();
    const around = window.setInterval(place, 500);
    return () => {
      window.clearInterval(steps);
      window.clearInterval(around);
      ambience.stop();
    };
  }, [site, walker, game, water]);
  // What the wilds look like now: which spots have grown back, which secrets are found.
  // Kept the same between the game's ticks unless they change, so the scene is not drawn up again
  // ten times a second for nothing (docs/FRAME_TIME_REPORT.md, 2026-11-20).
  const readyKey = site.spots.map((x) => (spotRegrowsIn(s, regionId, x.i) === 0 ? '1' : '0')).join('');
  const ready = useMemo(() => readyKey.split('').map((c) => c === '1'), [readyKey]);
  const foundKey = s.walk.secrets.join('|');
  const found = useMemo(() => new Set(foundKey ? foundKey.split('|') : []), [foundKey]);
  // A gathering note fades on its own: it is also in the game's log. So does a fight's.
  useEffect(() => {
    if (!gathered) return;
    const t = window.setTimeout(() => setGathered(null), 5000);
    return () => window.clearTimeout(t);
  }, [gathered]);
  useEffect(() => {
    if (!fought) return;
    const t = window.setTimeout(() => setFought(null), 5000);
    return () => window.clearTimeout(t);
  }, [fought]);

  // The controls, listed: keys on a computer, fingers on a phone.
  const help = (
    <aside className={`walk-hud walk-help ${touch ? 'walk-help-touch' : ''}`} id={helpId} aria-label="Controls">
      {touch ? (
        <>
        <details>
          <summary>Controls</summary>
          <span>Push the stick to walk, all the way to run</span>
          <span>Drag the scene to turn · pinch to zoom</span>
          <span>Tap the scene, or Strike, to strike</span>
          <span>In a fight, Roll stands beside Strike and Burst above it{carries ? '; hold Guard to parry' : ''}</span>
          <span>The belt above the buttons casts your arts; rest a finger on one to read its name</span>
          <span>The button beside Strike talks, goes in, gathers{mount ? ' or rides' : ''}; its corner lists everything in reach</span>
          <span>Tap the round map to open the region’s map</span>
        </details>
        {/* The drawing's weight, at hand in the menu rather than folded away with the controls. */}
        <LightSwitch
          light={light}
          onFull={() => {
            choseFull.current = true;
            setEasedLight(false);
          }}
        />
        </>
      ) : (
        <>
          <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows to walk</span>
          <span><kbd>Shift</kbd> to run · <kbd>Space</kbd> to jump</span>
          <span>Drag, or <kbd>Q</kbd> <kbd>E</kbd>, to turn · wheel to zoom</span>
          <span><kbd>F</kbd> to talk, go in, gather or search</span>
          <span><kbd>M</kbd> for the map of the region</span>
          <span><kbd>J</kbd> or click to strike · <kbd>K</kbd> to burst · <kbd>L</kbd> to roll</span>
          <span><kbd>1</kbd>–<kbd>4</kbd> for the arts on your belt</span>
          {carries && <span><kbd>{keyName(settings.swordKey)}</kbd> to draw or sheathe your sword</span>}
          {carries && <span>Hold <kbd>I</kbd> to guard: raise it as a blow comes to parry, then strike back</span>}
          {mount && <span><kbd>R</kbd> to ride your {mount.name}, and to get down</span>}
          <span><kbd>?</kbd> for this list · <kbd>Esc</kbd> to close what is open, then to leave</span>
          <LightSwitch
            light={light}
            onFull={() => {
              choseFull.current = true;
              setEasedLight(false);
            }}
          />
        </>
      )}
    </aside>
  );

  // The list of controls is only there to point at while it is open: in the phone's menu, behind a
  // computer's Controls button.
  const helpShown = touch ? menuOpen : helpOpen;

  // Heaven's storm overhead, the raid at the gate, and what a strike would land on: under the
  // header on a computer, in the phone's column under its card.
  const stormSection = storm && (
    <section className="walk-hud walk-storm" aria-label="Heavenly tribulation">
      <strong>
        ⚡ The Tribulation of {REALMS[storm.target].name} · bolt {Math.min(storm.bolt + 1, stormTotal)} of {stormTotal}
      </strong>
      <span role="status">{stormNote ?? (s.legacy.seasonal ? SEASON_BOLT_NOTE : 'Each bolt marks the ground first. Get out from under the mark before it strikes.')}</span>
      {(canPlant || storm.array || toRaise > 0 || storm.raised !== null) && (
        <div className="row wrap" style={{ justifyContent: 'center' }}>
          {canPlant && (
            <button className="small" onClick={plant}>
              🌩️ Plant your array <kbd>1</kbd>
            </button>
          )}
          {storm.array && <span className="faint text-xs">Your array stands. Stay inside it.</span>}
          {toRaise > 0 && storm.raised === null && (
            <button className="small" onClick={raise}>
              💎 Raise a treasure <kbd>2</kbd> · {toRaise} left
            </button>
          )}
          {storm.raised !== null && <span className="faint text-xs">A treasure is held up for the next bolt.</span>}
        </div>
      )}
    </section>
  );
  const raidSection = raidFrom && (field.party || raid) && (
    <section className="walk-hud walk-storm" aria-label="Raid at the gate">
      <strong>
        ⚔️ Raiders of the {raidFrom}
        {raid ? ` · ${raid.cut.length} of ${raid.party} cut down` : ''}
      </strong>
      <span role="status">
        {raidNote ??
          (raidOn && raid
            ? `Every one you cut down weakens the raid. What is left of it: ${fmtBar(raidLeft(raid))}, against a gate of ${fmtBar(sectDefence(s))}. ${clock(raidSecondsLeft(s))} before they storm it.`
            : raid
              ? 'They are coming up the road.'
              : (s.ownSect.lastRaid?.text ?? ''))}
      </span>
    </section>
  );
  const targetSection = target && !busy && (
    <section className="walk-hud walk-target" aria-label="In reach">
      <div className="spread">
        <strong>{target.name}</strong>
        <span className="faint text-sm">{REALMS[target.rank]?.name}</span>
      </div>
      <Bar kind="hp" value={target.hp} max={target.maxHp} label={`${fmtBar(target.hp)} / ${fmtBar(target.maxHp)}`} ariaLabel={`${target.name} health`} />
      <span className="walk-target-keys">
        <kbd>J</kbd> or click to strike · <kbd>K</kbd> to burst ({burstCost(game)} qi) · <kbd>L</kbd> to roll{carries && <> · <kbd>I</kbd> to guard</>}
      </span>
    </section>
  );

  return createPortal(
    <div className={`walk-mode ${touch ? 'walk-mode-touch' : ''}`} ref={dialog} inert={!shown && !!hold} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={helpShown ? helpId : undefined}>
      {/* The scene takes focus first, so the keys move the figure straight away. */}
      <div
        className="walk-stage"
        tabIndex={0}
        role="application"
        aria-label={`${place}. The world, drawn around you.`}
        aria-describedby={helpShown ? helpId : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
      >
        {webgl ? (
          <WebglGuard fallback={<NoWebgl />} onRefused={() => setWebgl(false)}>
          <Canvas
            // The street holds still while you are inside a building: one scene drawn at a time. And
            // behind the market's stalls or an array's list, under the dim of the sheet: drawn on
            // regardless, a slow computer spent every moment on frames nobody was looking at, and
            // the market's list (and the game's own clock) waited behind them.
            frameloop={inside ? 'never' : 'always'}
            camera={{ fov: 55, near: 0.1, far: 900 }}
            dpr={canvasDpr(sharp, light, bare, touch)}
            // No edge smoothing from the graphics card: it cost seven frames a second on the owner's
            // machine (docs/FRAME_TIME_REPORT.md, speed pass 2026-11-20), and measured again in
            // December 2026 it took a frame from about 12 ms to 18 (docs/PERF_AUDIT.md). 'msaa' is that
            // audit's switch, to measure it again.
            gl={{ antialias: walkSkipped('msaa') }}
            shadows={canvasShadows(!light)}
            fallback={<NoWebgl />}
            onCreated={({ gl }) => {
              if (!gl.getContext()) setWebgl(false);
            }}
          >
            <WalkScene
              entry={entry}
              walker={walker}
              people={people}
              followers={followers}
              gender={s.player.gender === 'female' ? 'female' : 'male'}
              sword={carries}
              still={still}
              ready={ready}
              found={found}
              worldSec={worldSec}
              weather={sceneWeather}
              light={light}
              bare={bare}
              glow={settings.visualEffects}
              life={settings.visualEffects ? life : noLife}
              water={water}
              mist={settings.visualEffects ? mist : 0}
              season={cal.season}
              crispInk={sharp && !touch}
              smooth={smooth.current}
              onSharpness={setSharp}
              onLighter={(on) => {
                if (!on) {
                  setEasedLight(false);
                  return;
                }
                // A player who turned the full drawing back on has chosen it.
                if (choseFull.current) return;
                setEasedLight(true);
                // Said the first time a visit.
                if (easedOnce.current) return;
                easedOnce.current = true;
                setEased('Drawing lighter to keep the walk smooth. The Lighter button turns it back.');
              }}
              hunt={(ramp) => (
                <>
                {storm && (
                  <StormScene
                    key={`storm:${storm.target}`}
                    walker={walker}
                    firstBolt={storm.bolt}
                    total={stormTotal}
                    array={storm.array}
                    raised={storm.raised !== null}
                    flashes={!still && settings.visualEffects}
                    onStrike={onBolt}
                  />
                )}
                <CombatFx walker={walker} enabled={!still && settings.visualEffects} />
                <CacheScene caches={caches.filter((c) => !isDug(s, regionId, c.i))} land={site.land} walker={walker} still={still} />
                <GlintScene at={glintWaiting(s, regionId) ? wildsAt.glint : null} land={site.land} walker={walker} still={still} />
                <WandererScene at={wandererWaiting(s, regionId) ? wildsAt.wanderer : null} land={site.land} walker={walker} />
                <HiddenPlacesScene site={site} spots={shownHidden} ramp={ramp} />
                <HuntScene
                  field={field}
                  ramp={ramp}
                  walker={walker}
                  active={!busy}
                  targetUid={target?.uid ?? null}
                  onSwing={onSwing}
                  onTarget={(f) => {
                    targetRef.current = f;
                    setTarget(
                      f
                        ? {
                            uid: f.uid,
                            monsterId: f.monsterId,
                            hp: f.hp,
                            maxHp: f.maxHp,
                            name: f.name ?? MONSTERS[f.monsterId]?.name ?? '',
                            rank: f.raider !== undefined ? (game.state.ownSect.raid?.realm ?? game.state.player.realm) : (MONSTERS[f.monsterId]?.realm ?? 0),
                          }
                        : null,
                    );
                  }}
                />
                </>
              )}
              onMove={onMove}
              onNear={onNear}
            />
          </Canvas>
          </WebglGuard>
        ) : (
          <NoWebgl />
        )}
      </div>

      {touch ? (
        <div className="walk-hud walk-phone-top">
          <div className="walk-phone-row">
            <WalkCard
              titleId={titleId}
              title={title}
              open={cardOpen}
              onToggle={() => setCardOpen((o) => !o)}
              hp={hpShown}
              maxHp={stats.maxHp}
              qi={s.player.qi}
              maxQi={stats.maxQi}
              soul={PATHS[s.player.activePath]?.resource === 'soulEnergy' ? { value: handSoulEnergy(s), max: PATHS.soul.resourceMax } : undefined}
              alerts={alerts}
            >
              <span className="walk-region">{home ? 'Your sect' : regionName(regionId)}</span>
              {/* The hour (by its shichen) and the weather: what the light and the sky are showing. */}
              <span className="walk-hour">
                {cal.shichen} · {weather.label}
              </span>
              {cacheHint && <span className="walk-cache text-xs">🀄 {cacheHint}</span>}
              {wildsHint && <span className="walk-cache text-xs">{wildsHint}</span>}
            </WalkCard>
            <div className="walk-phone-corner">
              {!mapOpen && <MiniMap site={site} mover={readMover} onOpen={() => setMapOpen(true)} />}
              {/* The way out in sight under the menu, not only inside it (the Foundations audit, 8 Dec 2026). */}
              <div className="walk-corner-stack">
                <MenuButton open={menuOpen} controls={menuId} onOpen={() => setMenuOpen((o) => !o)} />
                <CornerLeaveButton words={leaveWords} armed={leaveArmed && (!!s.storm || (home && raidOn))} onLeave={leave} />
              </div>
            </div>
          </div>
          {stormSection}
          {raidSection}
          {targetSection}
        </div>
      ) : (
        <div className="walk-hud walk-desk-top">
          <WalkCard
            titleId={titleId}
            title={title}
            region={title !== regionName(regionId) || home ? <span className="walk-region">{home ? 'Your sect' : regionName(regionId)}</span> : undefined}
            weather={weather.label}
            open={cardOpen}
            onToggle={() => setCardOpen((o) => !o)}
            hp={hpShown}
            maxHp={stats.maxHp}
            qi={s.player.qi}
            maxQi={stats.maxQi}
            soul={PATHS[s.player.activePath]?.resource === 'soulEnergy' ? { value: handSoulEnergy(s), max: PATHS.soul.resourceMax } : undefined}
            alerts={alerts}
          >
            {/* The hour (by its shichen) and the weather: what the light and the sky are showing. */}
            <span className="walk-hour">
              {cal.shichen} · {weather.label}
            </span>
            {cacheHint && <span className="walk-cache text-xs">🀄 {cacheHint}</span>}
            {wildsHint && <span className="walk-cache text-xs">{wildsHint}</span>}
          </WalkCard>
          {/* The corner: the way to the map and the way out, over the small map itself. */}
          <div className="walk-desk-corner">
            <div className="walk-desk-buttons">
              <button className="walk-map-button" onClick={() => setMapOpen(true)}>
                Map <kbd>M</kbd>
              </button>
              <button className="walk-leave" onClick={leave}>
                Leave <kbd>Esc</kbd>
              </button>
            </div>
            {!mapOpen && !busy && <MiniMap site={site} mover={readMover} onOpen={() => setMapOpen(true)} />}
          </div>
        </div>
      )}

      {/* The line of news over the scene, bottom up: where you are standing, what F does here (on a
          phone, the button beside Strike does it), gathering under way, what just happened, and the
          battle advice. One column, so nothing in it ever lands on anything else in it. */}
      <div className="walk-hud walk-feed">
        <p className="walk-by" role="status">
          {by ? by.name : ''}
        </p>
        {!busy && !storm && (touch ? (
          blockedNote && (
            <p className="walk-door walk-note" role="status">
              {blockedNote}
            </p>
          )
        ) : npc && talkFirst(npc, !!door) ? (
          <button className="walk-door" onClick={() => talk(npc)}>
            Talk to {npc.name} <kbd>F</kbd>
          </button>
        ) : door ? (
          <button className="walk-door" onClick={() => enter(door)}>
            {door.teleport ? 'Use' : 'Enter'} {door.name} <kbd>F</kbd>
          </button>
        ) : find ? (
          <FindPrompt find={find} regionId={regionId} onUse={() => actOn(find)} />
        ) : riding && mount ? (
          // In the saddle, the way down is at hand (R, or this).
          <button className="walk-door" onClick={ride}>
            Get down from your {mount.name} <kbd>R</kbd>
          </button>
        ) : null)}
        {gathering && (
          <div className="walk-gathering" role="status">
            <span>Gathering {SKILL_ACTIONS[gathering.actionId]?.name ?? ''}…</span>
            <span className="walk-gathering-bar" style={{ animationDuration: `${GATHER_MS}ms` }} />
          </div>
        )}
        <p className="walk-toast" role="status">
          {fought ?? gathered ?? eased ?? ''}
        </p>
        {!busy && !storm && <HuntAdviceLine field={field} walker={walker} touch={touch} />}
      </div>

      {/* The storm overhead, the raid at your gate, and what a strike would land on: on a phone
          they stand in the column under the card (above). */}
      {!touch && stormSection}
      {!touch && raidSection}
      {!touch && targetSection}

      {landmark && <LandmarkCard id={landmark} onClose={() => setLandmark(null)} />}
      {hiddenFound && <HiddenPlaceCard id={hiddenFound} onClose={() => setHiddenFound(null)} />}
      {meeting !== null && (
        <MeetingSheet
          uid={meeting}
          onClose={(said) => {
            setMeeting(null);
            if (said) setGathered(said);
          }}
        />
      )}
      {reading && <WaystoneSheet way={reading} onClose={() => setReading(null)} onSetOut={leave} />}
      {opened && <SecretSheet id={opened} onClose={() => setOpened(null)} />}
      {!touch && (
        <div className="walk-hud walk-desk-help">
          {helpOpen && <ControlsPanel onClose={() => setHelpOpen(false)}>{help}</ControlsPanel>}
          <ControlsButton open={helpOpen} controls={helpId} onToggle={() => setHelpOpen((o) => !o)} />
        </div>
      )}
      {!touch && !busy && <DeskBelt arts={beltArts} onArt={art} storm={!!storm} />}
      {touch && menuOpen && (
        <WalkMenu id={menuId} onClose={() => setMenuOpen(false)} leave={{ ...leaveWords, note: leaveArmed ? (stormNote ?? raidNote) : null, onLeave: leave }}>
          {help}
        </WalkMenu>
      )}
      {mapOpen && <RegionMapSheet site={site} me={walker.mover} onClose={() => setMapOpen(false)} />}

      {talking && (
        <TalkSheet
          npc={talking}
          onClose={() => setTalking(null)}
          onGo={(page) => onGo?.(page)}
          onEnter={
            talking.venue
              ? () => {
                  const d = site.doors.find((x) => x.venue === talking.venue) ?? null;
                  setTalking(null);
                  setInside(d);
                }
              : undefined
          }
        />
      )}

      {indoors && town && (
        <InteriorMode
          venue={indoors}
          title={`${town.name} ${VENUE_TITLE[indoors]}`}
          town={town.name}
          keeper={people.npcs.find((n) => n.kind === 'keeper' && n.venue === indoors)}
          // A few of the town's people in here too: a different few in each of its buildings.
          folk={folkInside.slice(INDOOR_ORDER.indexOf(indoors) * 2).slice(0, { village: 1, town: 2, city: 3 }[town.tier])}
          onServe={() => setServing(true)}
          onLeave={() => {
            setServing(false);
            setInside(null);
          }}
        />
      )}
      {inside?.venue && town && (!building || serving) && (
        <Modal title={`${town.name} ${VENUE_TITLE[inside.venue]}`} onClose={() => (building ? setServing(false) : setInside(null))} wide>
          {inside.venue === 'market' && <MarketVenue town={town} />}
          {inside.venue === 'restaurant' && <RestaurantVenue town={town} />}
          {inside.venue === 'teahouse' && <TeahouseVenue />}
          {inside.venue === 'auction' && <AuctionHall />}
        </Modal>
      )}
      {inside?.teleport && (
        <Modal title="The Teleportation Array" onClose={() => setInside(null)} wide>
          <TeleportList />
        </Modal>
      )}
      {ownHall && (
        <InteriorMode
          venue="sectHall"
          title={`${s.ownSect.name}, the Main Hall`}
          town="Your sect"
          keeper={people.npcs.find((n) => n.id.startsWith('sectmember:'))}
          // The rest of your disciples to the hall's places, as many as it has (data/interiors.ts).
          folk={people.npcs.filter((n) => n.id.startsWith('sectmember:')).slice(1, 10)}
          colours={OWN_HALL_COLOURS[s.ownSect.alignment]}
          serveLabel="Your sect’s page"
          onServe={leave}
          onLeave={() => setInside(null)}
        />
      )}
      {sectHall && (
        <InteriorMode
          venue="sectHall"
          title={`${SECT_BY_ID[sectHall]?.name ?? 'The sect'}, the Main Hall`}
          town={regionName(regionId)}
          keeper={people.npcs.find((n) => n.id === `elder:${headOf(sectHall)?.id}`)}
          // Each to their own places (data/interiors.ts): two elders, three rivals, four disciples.
          folk={[
            ...upTo(2, people.npcs.filter((n) => n.kind === 'elder' && n.id !== `elder:${headOf(sectHall)?.id}`)),
            ...upTo(3, people.npcs.filter((n) => n.kind === 'cast' && RIVALS.find((r) => r.id === n.castId)?.sect === sectHall)),
            ...upTo(4, people.npcs.filter((n) => n.kind === 'disciple' && n.id.startsWith(`disciple:${sectHall}:`))),
          ]}
          colours={SECT_STYLE[sectHall]}
          onServe={() => setServing(true)}
          onLeave={() => {
            setServing(false);
            setInside(null);
          }}
        />
      )}
      {sectHall && serving && (
        <SectSheet
          sectId={sectHall}
          region={regionId}
          painted={false}
          onClose={() => setServing(false)}
          onGo={(page) => {
            if (page === 'sect') onGo?.('sect');
          }}
        />
      )}

      {touch && (
        <TouchControls
          walker={walker}
          busy={busy}
          fighting={fighting}
          onStrike={strike}
          burstCost={burstCost(game)}
          onDodge={roll}
          onGuard={carries ? (up) => (up ? walker.guardDown() : walker.guardUp()) : undefined}
          arts={beltArts}
          onArt={art}
          options={options}
        />
      )}
    </div>,
    document.body,
  );
}

/** The drawing's weight: lighter for a phone or a slower computer (the same device setting as on Settings). */
function LightSwitch({ light, onFull }: { light: boolean; /** Turned off: the lighter drawing the walk took on by itself goes too. */ onFull: () => void }) {
  return (
    <button
      className="walk-light small"
      aria-pressed={light}
      onClick={() => {
        if (light) onFull();
        updateSettings(light ? { lightWalk: false, bareWalk: false } : { lightWalk: true });
      }}
    >
      Lighter drawing: {light ? 'on' : 'off'}
    </button>
  );
}

/** What F does at a spot, a secret or a waystone, or why a spot cannot be picked yet. */
function FindPrompt({ find, regionId, onUse }: { find: Find; regionId: string; onUse: () => void }) {
  const game = useGame();
  if (find.kind === 'spot') {
    const name = SKILL_ACTIONS[find.spot.actionId]?.name ?? 'it';
    const why = spotBlocker(game.state, regionId, find.spot.i);
    if (why) {
      return (
        <p className="walk-door walk-note" role="status">
          {name}: {why}
        </p>
      );
    }
    return (
      <button className="walk-door" onClick={onUse}>
        {find.spot.kind === 'tree' ? 'Cut' : find.spot.kind === 'ore' ? 'Mine' : 'Gather'} {name} <kbd>F</kbd>
      </button>
    );
  }
  if (find.kind === 'glint') {
    return (
      <button className="walk-door" onClick={onUse}>
        Pick up what glints <kbd>F</kbd>
      </button>
    );
  }
  if (find.kind === 'wanderer') {
    return (
      <button className="walk-door" onClick={onUse}>
        Speak with the traveller <kbd>F</kbd>
      </button>
    );
  }
  if (find.kind === 'cache') {
    return (
      <button className="walk-door" onClick={onUse}>
        Dig up the buried cache <kbd>F</kbd>
      </button>
    );
  }
  if (find.kind === 'secret') {
    return (
      <button className="walk-door" onClick={onUse}>
        {SEARCH_VERB[SECRET_BY_ID[find.secret.id].kind]} <kbd>F</kbd>
      </button>
    );
  }
  return (
    <button className="walk-door" onClick={onUse}>
      Read the waystone: to {regionName(find.way.to)} <kbd>F</kbd>
    </button>
  );
}

/**
 * Standing on a teleportation array: every region, the ones you have walked to with their price and
 * the button, the rest named so you know the array would reach them once you had (systems/map.ts).
 */
function TeleportList() {
  const game = useGame();
  const s = game.state;
  const here = currentRegionId(s);
  const known = REGION_MAP.filter((r) => r.id !== here && s.map.visited.includes(r.id));
  const unknown = REGION_MAP.filter((r) => r.id !== here && !s.map.visited.includes(r.id));
  return (
    <div className="col stack-3">
      <p className="muted" style={{ margin: 0 }}>
        The array folds the road shut and sets you down at once in any land you have stood in before. It is not cheap.
      </p>
      {known.length === 0 && <p className="faint">You have stood nowhere else yet. Walk a road once, and its far array will answer.</p>}
      {known.map((r) => (
        <section key={r.id} className="panel col stack-1">
          <strong>{regionName(r.id)}</strong>
          <TeleportOffer regionId={r.id} bare />
        </section>
      ))}
      {unknown.length > 0 && <p className="faint text-sm">Not yet: {unknown.map((r) => regionName(r.id)).join(', ')}.</p>}
    </div>
  );
}

/**
 * Battle advice (roadmap stage 61, Release 2; Settings): in a fight by hand, the art to press now and
 * one line of why. On by default until Foundation Establishment. Read four times a second, since a
 * foe's wind-up lives in the hunt and not the game.
 */
function HuntAdviceLine({ field, walker, touch }: { field: HuntField; walker: Walker; touch: boolean }) {
  const game = useGame();
  const settings = useSettings();
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 250);
    return () => window.clearInterval(id);
  }, []);
  const s = game.state;
  if (!adviceOn(settings.battleAdvice, s.player.realm)) return null;
  const foe = field.target(walker.mover);
  if (!foe || foe.mode === 'dead' || foe.mode === 'roam' || foe.mode === 'home') return null;
  const m = MONSTERS[foe.monsterId];
  const arts = [0, 1, 2, 3].flatMap((slot) => {
    const t = beltArt(s, slot);
    if (!t) return [];
    const why = artBlocker(game, slot, m ?? null);
    return [{ slot, t, wait: field.artWait(t.id), affordable: !why || why === 'Nothing in reach.' }];
  });
  const advice = huntAdvice(arts, {
    myHpShare: s.player.hp / Math.max(1, playerStats(s, game.mods()).maxHp),
    foeHpShare: foe.hp / Math.max(1, foe.maxHp),
    foeWindup: foe.mode === 'windup',
    foeElement: m?.element ?? null,
    overcomes: (el) => !!m?.element && elementMultiplier(el as never, m.element) > 1,
  });
  if (!advice) return null;
  return (
    <p className="walk-toast walk-advice" role="status">
      💡 {touch ? '' : `${advice.slot + 1}: `}{advice.why}
    </p>
  );
}
