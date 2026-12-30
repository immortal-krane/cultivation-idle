import type { ReminderKind } from '../engine/systems/reminders';
import { useSyncExternalStore } from 'react';
import type { DetailLevel } from '../data/detail';
import { isAccent, isTheme, type AccentId, type ThemeId } from '../data/themes';

// Per-device presentation settings (audio & effects). Deliberately not part of the save. See docs/SPEC.md (M8) §5.

export interface DeviceSettings {
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  muted: boolean;
  visualEffects: boolean;
  reducedMotion: boolean;
  /** How much of itself the interface shows. See src/data/detail.ts. */
  detail: DetailLevel;
  /** Set once the player has been asked which of the three they want. */
  detailChosen: boolean;
  /** Notify when something needs you, while the game is open but out of sight (platform/notify.ts). */
  notify: boolean;
  /**
   * The walking mode drawn lighter (docs/SPEC.md (M19), M19.8): no ink pass, fewer trees and rocks,
   * lighter weather, and one pixel for every pixel rather than a sharper screen's more.
   */
  lightWalk: boolean;
  /**
   * The walking mode drawn lightest: everything the lighter drawing drops, and no grass, falling
   * weather or small life either (Adorian, 2026-11-26: the lighter drawing still lagged in towns).
   */
  bareWalk: boolean;
  /**
   * Walking the world in 3D at all (docs/SPEC.md (M19)). On by default; turned off, the Walk buttons
   * go and the game is the map and its sheets, as it was before the walking mode existed.
   */
  walking: boolean;
  /**
   * Send anonymous play statistics once a day (platform/playStats.ts). Off until the player says
   * yes: the privacy policy promised that anything like analytics would be asked for first.
   */
  shareStats: boolean;
  /** Set once the player has answered the question, either way. */
  statsAsked: boolean;
  /** The look of the interface (data/themes.ts, src/themes.css). */
  theme: ThemeId;
  /** The highlight colour on top of it; 'theme' is the theme's own. */
  accent: AccentId;
  /** Which entries the Chronicle shows (App.tsx, CHRONICLE_FILTERS). */
  logFilter: LogFilter;
  /** How large the interface's text is (src/themes.css, data-text). */
  textSize: TextSize;
  /** Which notifications to send, when notifications are on (ui/useNotifyEvents.ts). */
  alerts: Partial<Record<AlertKind, boolean>>;
  /** Reminders when the game is closed, sent as pushes to this device (platform/push.ts, roadmap stage 44). */
  reminders: boolean;
  /** Which reminders, when they are on: every kind unless switched off. */
  reminderKinds: Partial<Record<ReminderKind, boolean>>;
  /** The sound each kind of Chronicle event makes, where the player chose one (ui/fx/GameFeedback.tsx). */
  sounds: Partial<Record<SoundCue, CueSound>>;
  /** On a wide screen, the Chronicle folded to a narrow strip beside the page (a review 2026-11-10). Read once, to set `chronicleView`. */
  chronicleFolded: boolean;
  /**
   * How the Chronicle sits on a wide screen (the interface redesign, 2026-11-24): `line`, its latest
   * entry in one line under the page with the whole scroll a press away, or `column`, the whole scroll
   * kept open beside the page. A phone always opens it as a sheet.
   */
  chronicleView: ChronicleView;
  /** Page paintings drawn as a shorter band, for more of the page on the first screen. */
  compactHeader: boolean;
  /** Tighter spacing on every page, for players who know their way (roadmap stage 52). */
  compactView: boolean;
  /** Warnings ahead of time, by kind, all off until chosen (systems/ahead.ts, roadmap stage 52). */
  ahead: Partial<Record<string, boolean>>;
  /** Open straight into the last cultivator instead of the main menu (roadmap stage 37). */
  skipMenu: boolean;
  /** A green tick on items already in the codex, where things are bought or bid for (a player's ask, 2026-11-18). */
  codexTick: boolean;
  /**
   * The sidebar's groups in the order you put them (roadmap stage 40, Haru: "move these around and
   * rearrange it like with discord servers"); groups not named here keep their own place after them.
   */
  navOrder: string[];
  /** The sidebar's groups folded shut, by title. */
  navFolded: string[];
  /** How a Martial Stage duel plays out (ui/DuelReplay.tsx): in its own time, four times as fast, or the result at once. */
  duelPlayback: DuelPlayback;
  /** The Three Thousand as a list, the galaxy not drawn: kept once chosen (Atyi, 2026-11-18). */
  galaxyList: boolean;
  /** A lit world's turning planet left unloaded on its card, for a slower computer. */
  planetHidden: boolean;
  /** Ranked Ascent's cards folded away on the menu and the roster, by a player not taking part. */
  rankedHidden: boolean;
  /** Pins this device kept before they moved into the save (legacy.pinnedWorlds). Carried in once by The Three Thousand, then empty. */
  pinnedWorlds: string[];
  /** Items to watch for at auction, by id: the Overview says when one is on a board (a review, 2026-11-18). */
  auctionWatch: string[];
  /**
   * Fine crafts (Perfection, Beyond Peak) in the Chronicle: a crafter making them every batch found
   * they filled it (WhirlyKing, 2026-11-20).
   */
  chronicleCrafts: boolean;
  /**
   * Rare finds that keep coming (gathering, worker puppets, a monster's rare drop) in the Chronicle:
   * puppets turned up the same herb dozens of times a minute (Blackshard, 2026-11-27).
   */
  chronicleFinds: boolean;
  /** The low drone under the music, which swells and falls like waves (Drysh, 2026-11-30: wanted it off, the rest kept). */
  drone: boolean;
  /**
   * Flashes and shake (roadmap stage 61, Release 2): a foe lit as it is struck, you shaking when hit,
   * the white of a bolt. A switch of its own, apart from Reduced motion, for players who want the
   * movement and not the flashing.
   */
  flashes: boolean;
  /** Advice in a fight by hand (roadmap stage 61): on for new cultivators until Foundation, or always, or never. */
  battleAdvice: 'auto' | 'on' | 'off';
  /** The walk's Draw/Sheathe key, as a KeyboardEvent code (world3d/sword.ts): the first key the walk lets you change. */
  swordKey: string;
  /**
   * Before a breakthrough, a seclusion or leaving a secret realm, one short list of what is not ready
   * and what going anyway costs (roadmap stage 59, systems/beforeYouGo.ts). On until switched off.
   */
  readyList: boolean;
  /** The edge of the screen answers what you are doing (roadmap stage 52, ui/ScreenEdge.tsx). On until switched off. */
  screenEdge: boolean;
}

/** The walk's own keys, which the Draw/Sheathe key may not take (world3d/WalkMode.tsx). */
export const WALK_KEYS_TAKEN = [
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight', 'Space',
  'KeyQ', 'KeyE', 'KeyF', 'Enter', 'KeyJ', 'KeyK', 'KeyL', 'KeyI', 'KeyR', 'KeyM', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Escape', 'Tab',
];

/** Whether a key may be the Draw/Sheathe key: a letter, a digit or a function key the walk does not use. */
export function freeSwordKey(code: string): boolean {
  return /^(Key[A-Z]|Digit[0-9]|F([1-9]|1[0-2])|Backquote|Minus|Equal|BracketLeft|BracketRight|Semicolon|Quote|Comma|Period|Slash|Backslash)$/.test(code) && !WALK_KEYS_TAKEN.includes(code);
}

/** How a key is written for a player: X, 5, F2, `. */
export function keyName(code: string): string {
  const named: Record<string, string> = { Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\' };
  return named[code] ?? code.replace(/^Key|^Digit/, '');
}

export type DuelPlayback = 'watch' | 'fast' | 'instant';
export const DUEL_PLAYBACKS: DuelPlayback[] = ['watch', 'fast', 'instant'];

export type LogFilter = 'all' | 'loot' | 'progress' | 'warnings';
export type TextSize = 'small' | 'normal' | 'large' | 'larger';
export type AlertKind = 'breakthrough' | 'seclusion' | 'defeat' | 'secretRealm' | 'queue' | 'invasion';
/** Kinds of event that make a sound, each of which the player may give a sound of their own (a player's ask). */
export type SoundCue = 'breakthrough' | 'stage' | 'achievement' | 'insight' | 'level' | 'find' | 'danger' | 'progress';
/** The game's own sounds a cue may take, or none. */
export type CueSound = 'gong' | 'chime' | 'levelUp' | 'success' | 'danger' | 'thunder' | 'none';
export const CUE_SOUNDS: CueSound[] = ['gong', 'chime', 'levelUp', 'success', 'danger', 'thunder', 'none'];
const LOG_FILTERS: LogFilter[] = ['all', 'loot', 'progress', 'warnings'];
const TEXT_SIZES: TextSize[] = ['small', 'normal', 'large', 'larger'];

/** Whether this kind of notification is wanted: all of them are, until switched off. */
export function alertWanted(settings: DeviceSettings, kind: AlertKind): boolean {
  return settings.alerts[kind] !== false;
}

export type ChronicleView = 'line' | 'column';
const CHRONICLE_VIEWS: ChronicleView[] = ['line', 'column'];

const KEY = 'ascendant-dao:settings:v1';

/** A phone or a tablet: a finger rather than a mouse. The walking mode starts lighter there. */
function touchFirst(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

const DEFAULTS: DeviceSettings = {
  masterVolume: 0.7,
  sfxVolume: 0.8,
  musicVolume: 0.45,
  muted: false,
  visualEffects: true,
  reducedMotion: prefersReducedMotion(),
  // Standard until asked. Somebody who never answers gets the middle, not the deep end, and an
  // existing player is caught by `detailChosen` below rather than by this.
  detail: 2,
  detailChosen: false,
  // Off until asked for: the browser's permission prompt must come from the player's own click.
  notify: false,
  lightWalk: touchFirst(),
  bareWalk: false,
  walking: true,
  shareStats: false,
  statsAsked: false,
  theme: 'lacquer',
  accent: 'theme',
  logFilter: 'all',
  textSize: 'normal',
  alerts: {},
  // Off until asked for, as notifications are: the browser's permission must come from a click.
  reminders: false,
  reminderKinds: {},
  sounds: {},
  chronicleFolded: false,
  chronicleView: 'line',
  compactHeader: false,
  compactView: false,
  ahead: {},
  skipMenu: false,
  codexTick: false,
  navOrder: [],
  navFolded: [],
  duelPlayback: 'fast',
  galaxyList: false,
  planetHidden: false,
  rankedHidden: false,
  pinnedWorlds: [],
  auctionWatch: [],
  swordKey: 'KeyX',
  chronicleCrafts: true,
  chronicleFinds: true,
  readyList: true,
  screenEdge: true,
  drone: true,
  flashes: true,
  battleAdvice: 'auto',
};

/**
 * Reconcile a saved settings file with the defaults.
 *
 * Exported and pure so it can be tested: it carries two rules that are easy to get wrong and
 * expensive to get wrong, and neither is reachable through the storage-backed `load` below in a
 * test environment with no localStorage. See settings.test.ts.
 */
export function reconcile(saved: Partial<DeviceSettings> | null): DeviceSettings {
  if (!saved) return { ...DEFAULTS };
  // Standard is the default for everybody, including a settings file written before the detail
  // levels existed: the owner's call, made after seeing both. Anybody who wants the full interface
  // back has it one click away under Settings.
  const merged = { ...DEFAULTS, ...saved };
  // A level from a hand-edited file, or from a future version, must not leave the stylesheet keyed
  // to a value none of its rules match — which renders as the full interface, or, if a rule is
  // ever written the other way round, as a blank screen.
  if (merged.detail !== 1 && merged.detail !== 2 && merged.detail !== 3) merged.detail = 2;
  // The same for a theme or accent this version does not know: the default, not an unstyled page.
  if (!isTheme(merged.theme)) merged.theme = DEFAULTS.theme;
  if (!isAccent(merged.accent)) merged.accent = DEFAULTS.accent;
  if (!LOG_FILTERS.includes(merged.logFilter)) merged.logFilter = DEFAULTS.logFilter;
  if (!TEXT_SIZES.includes(merged.textSize)) merged.textSize = DEFAULTS.textSize;
  // A player from before the line keeps what they had: the column beside the page, unless they had
  // folded it away. Only a newcomer starts with the line.
  if (!CHRONICLE_VIEWS.includes(saved.chronicleView as ChronicleView)) merged.chronicleView = saved.chronicleFolded === true ? 'line' : 'column';
  if (!DUEL_PLAYBACKS.includes(merged.duelPlayback)) merged.duelPlayback = DEFAULTS.duelPlayback;
  if (!merged.alerts || typeof merged.alerts !== 'object') merged.alerts = {};
  if (typeof merged.reminders !== 'boolean') merged.reminders = false;
  if (!merged.reminderKinds || typeof merged.reminderKinds !== 'object') merged.reminderKinds = {};
  if (!merged.ahead || typeof merged.ahead !== 'object') merged.ahead = {};
  if (!Array.isArray(merged.navOrder) || merged.navOrder.some((x) => typeof x !== 'string')) merged.navOrder = [];
  if (typeof merged.galaxyList !== 'boolean') merged.galaxyList = false;
  if (typeof merged.planetHidden !== 'boolean') merged.planetHidden = false;
  if (typeof merged.rankedHidden !== 'boolean') merged.rankedHidden = false;
  if (typeof merged.readyList !== 'boolean') merged.readyList = true;
  if (typeof merged.flashes !== 'boolean') merged.flashes = true;
  if (typeof merged.screenEdge !== 'boolean') merged.screenEdge = true;
  if (!['auto', 'on', 'off'].includes(merged.battleAdvice)) merged.battleAdvice = 'auto';
  if (!Array.isArray(merged.pinnedWorlds) || merged.pinnedWorlds.some((x) => typeof x !== 'string')) merged.pinnedWorlds = [];
  if (!Array.isArray(merged.auctionWatch) || merged.auctionWatch.some((x) => typeof x !== 'string')) merged.auctionWatch = [];
  if (!Array.isArray(merged.navFolded) || merged.navFolded.some((x) => typeof x !== 'string')) merged.navFolded = [];
  if (typeof merged.swordKey !== 'string' || !freeSwordKey(merged.swordKey)) merged.swordKey = DEFAULTS.swordKey;
  if (!merged.sounds || typeof merged.sounds !== 'object') merged.sounds = {};
  // A sound this version does not have plays its kind's own instead.
  else merged.sounds = Object.fromEntries(Object.entries(merged.sounds).filter(([, v]) => CUE_SOUNDS.includes(v as CueSound)));
  return merged;
}

function load(): DeviceSettings {
  try {
    const raw = localStorage.getItem(KEY);
    return reconcile(raw ? (JSON.parse(raw) as Partial<DeviceSettings>) : null);
  } catch {
    return { ...DEFAULTS };
  }
}

let current = load();
const listeners = new Set<() => void>();

export function getSettings(): DeviceSettings {
  return current;
}

export function updateSettings(patch: Partial<DeviceSettings>): void {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage unavailable; settings still apply for this session.
  }
  for (const fn of listeners) fn();
}

/** The sidebar groups a newcomer starts with folded (UI review, 2026-12-28: 44 entries at once). */
export const NEWCOMER_FOLDED = ['Professions', 'Legacy', 'Account'];

/**
 * Called as a cultivator is made. Only somebody's very first: none other on the account and nothing
 * chosen on this device. Signing in to play an old one on a new device makes no cultivator, so it
 * never comes here. Reduced motion and the lighter walk are left out of what is stored, so both go on
 * following the device until the player sets something.
 */
export function foldForNewcomer(otherCultivators: number): void {
  try {
    if (otherCultivators > 0 || localStorage.getItem(KEY)) return;
    current = { ...current, navFolded: [...NEWCOMER_FOLDED] };
    const { reducedMotion: _motion, lightWalk: _walk, ...stored } = current;
    localStorage.setItem(KEY, JSON.stringify(stored));
  } catch {
    return; // Storage unavailable: everything stays open.
  }
  for (const fn of listeners) fn();
}

export function subscribeSettings(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useSettings(): DeviceSettings {
  return useSyncExternalStore(subscribeSettings, getSettings);
}
