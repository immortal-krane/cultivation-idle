// Ranked Ascent: the seasonal board the server checks (docs/VERIFIED-RANKING-PLAN.md, step 2).
//
// This module is the contract between the page and the server. Both run the same code: the server
// (supabase/functions/ranked-ascent, bundled by scripts/build-ranked-engine.mjs) creates the season
// character from a seed only it knows, and accepts each segment of play by replaying its commands with
// its own clock. The page (step 3) plays with a copy whose seed is taken out (`forPlayer`), since a
// player who knew the seed could foresee every roll and time a breakthrough to a lucky one. So the
// page's state is an estimate: after each segment the server's replay replaces it.
//
// What the server owns, and so the player cannot claim: the seed, the fate rolled at birth (root,
// physique, luck), the time (no segment ends after the server's now, and none starts before the last
// accepted one ended), and the board row, which is written from the server's replay, never from the
// client's numbers. A mismatched hash is not an accusation: the server's state simply replaces the
// client's.

import { MANUALS, STARTER_MANUALS } from '../data/manuals';
import { seasonStart } from '../data/rankedStart';
import type { Gender } from '../data/pronouns';
import { MARTIAL_PATHS, type MartialPathId } from '../data/types';
import { onSeasonDays, withClock } from './clock';
import { Game, MAX_OFFLINE_SEC } from './game';
import type { TribulationReport } from './systems/tribulation';
import { deserialize, serialize } from './save';
import { BIO_MAX, createInitialState, type GameState } from './state';
import { manualCompatibility } from './systems/cultivation';
import { CHOICES, RANKED_ARGS, type ArgShape } from './rankedArgs';
import { seasonMarks } from './seasonMarks';

export { SEASON_DEEDS, firstWords, seasonMarks } from './seasonMarks';

/** The game version this engine is: a season replays only with the version it pinned. */
export const RANKED_ENGINE_VERSION: string = __APP_VERSION__;

/** How often the loop ticks while the player is there. The page's replay and the server's must agree. */
export const RANKED_FRAME_MS = 250;
/** A gap longer than this between commands is time away, caught up in one update, as the page does. */
export const RANKED_AWAY_MS = 60_000;
/** A segment's most commands, and its longest span of play: segments are sent every few minutes. */
export const RANKED_MAX_COMMANDS = 2_000;
export const RANKED_MAX_SPAN_MS = MAX_OFFLINE_SEC * 1000 + 30 * 60_000;
/**
 * Play is late once it is this old when it reaches the server. A page in touch sends every minute and a
 * half, and a long time away can take a few minutes to catch up first.
 */
export const LATE_AFTER_MS = 15 * 60_000;
/**
 * How much late play a season takes: this much, coming back over a day. Play the server could not take in
 * an outage is kept on the device and is honest (nearly four hours of it, once: 2026-12-15). Without a
 * limit, days away could be written up afterwards as if they had been played (security audit, 2026-12-22).
 * Past it the hours still count, as time away.
 */
export const LATE_PLAY_MS = 4 * 3_600_000;
const LATE_BACK_MS = 24 * 3_600_000;
/** One late action costs the time since the one before it, but no more than this: a night away is not play. */
const LATE_GAP_MS = 30 * 60_000;
/** Why a command was left out for that. The page looks for these words (platform/rankedAscent.ts). */
export const LATE_PLAY = 'sent too late';
/** The longest name, as the game's own creation screen allows. */
const NAME_MAX = 24;

/** One thing the player did: a Game method by name, its arguments as plain JSON, and when (epoch ms). */
export interface RankedCommand {
  at: number;
  op: string;
  args: unknown[];
}

/** A stretch of play the page sends: built on `base`, ending at `endAt`, with the hash it reached. */
export interface RankedSegment {
  /** Chosen by the page, so a retried request is answered from what was stored and not applied twice. */
  id: string;
  base: number;
  endAt: number;
  commands: RankedCommand[];
  hash: string;
}

/** What the player chooses at a season's start: who, and which path. The fate is the same for all (data/rankedStart.ts). */
export interface RankedChoice {
  name: string;
  gender: Gender;
  path: MartialPathId;
}

/**
 * Commands that may never be replayed for a season character: anything that brings in or sends out
 * something the simulation did not make (saves, gifts, trades, other players, shared rewards), resets
 * or replaces the state, drives the loop itself, or carries a life past this one. Matched by name, and
 * by the words such commands use, so a later method with one of them in its name is refused too.
 */
const BLOCKED = new Set([
  'constructor', 'emit', 'log', 'guard', 'mods', 'invalidate', 'dispose', 'update', 'step', 'simulate', 'tickRealTime',
  'catchUp', 'catchingUp', 'startCatchUp', 'settleAfterAway', 'createCharacter', 'reincarnate',
  'replaceState', 'hardReset', 'save', 'saveNow', 'exportSave', 'importSave', 'giftSent', 'receiveGift',
  'payReceipts', 'earnHallReward', 'payHallGift',
  'setRanked', 'strikeCalamity', 'challengeCultivator',
  'rewriteFateRoot', 'rewriteFatePhysique', 'rewriteFateRace', 'chooseEcho', 'chooseVow', 'carryChoose', 'visitDisciple',
  // The Imprint Tree's nodes of stage 69, each good once a life.
  'holdBreath', 'resumeBreath', 'answerDemon', 'setAsideSeed', 'readLetter', 'startTruthTrial', 'retargetAlmanac', 'answerIncense',
  // The Imprint rework of 2026-12-06: marks and choices a season's server does not replay.
  'setHunt',
  'setDaoPriority', 'chooseEnlightened', 'chooseBreath', 'chooseBones', 'pinChair', 'inheritOwnSect', 'setRiddleAuto', 'prepareAnswer', 'setMindAuto', 'chooseNotebook', 'setOrder', 'chooseSignature', 'makeMasterwork', 'bindRobe', 'keepBank', 'chooseFork', 'makeAppointment', 'recallRoad', 'chooseForNext', 'chooseMeridians', 'choosePrivilege', 'answerRetreat', 'useRestStop', 'setReplant', 'setDawn', 'armSpare', 'bindWorkshop', 'chooseShape', 'markSparPartner', 'spar', 'salvage', 'setApprentice', 'strikeBargain', 'chooseCustomer', 'holdListing', 'buyHeld', 'sealHeirloom',
  // Named roots stay off until a season is made for them (the Spirit Roots plan).
  'awakenNamedRoot',
  'bindWorldseed',
  'chooseStar',
  'chooseOrigin',
  // A shape carried from past lives, a bout with another player's sect, and the ladder's gift to a hall:
  // each brings in what this season's play did not make (security audit, 2026-12-22).
  'bringBackShape', 'fightSectBout', 'setHallLevel',
]);
const BLOCKED_WORDS = /save|import|export|gift|receipt|friend|ranked|profile|supporter|reset|replace|reincarnat|legacy|perk/i;
/**
 * The season's wheel (data/rankedStart.ts): ending a life by choice, engraving perks with its imprints,
 * and the next life born to the same fate. The engine keeps the season's rules for each (a season life
 * ends only from Nascent Soul and deeper than any before it; perks that change the fate are closed).
 */
const SEASON_WHEEL = new Set(['endLife', 'buyPerk', 'turnSeasonWheel']);
/**
 * The player's own things whose names only look like the blocked words ("save", "reset" in "Preset",
 * "gift", "friend", "profile"): presets, layouts, gifts and trades with people in the game's own world,
 * and what the profile says. Refused, they were undone at the next check (season players' reports,
 * 2026-12-12 and 2026-12-14).
 */
const SEASON_OWN = new Set(['saveRoutine', 'saveFormationPreset', 'deleteFormationPreset', 'applyFormationPreset', 'saveGearSet', 'saveRoomLayout', 'resetRoom', 'saveBeastLayout', 'savePuppetLayout', 'offerLordGift', 'giveCompanionGift', 'tradeWithFriend', 'pickBonusFriend', 'sendSectGift', 'setProfileStatus']);
/**
 * Choices the pages still offer that a season does not take. The page refuses them when pressed
 * (rankedRecorder.ts): done there and then undone by the server's replay, they looked like lost progress.
 */
export const SEASON_CLOSED = new Set([
  'awakenNamedRoot', 'bindWorldseed', 'chooseStar', 'chooseOrigin',
  'chooseEcho', 'chooseVow', 'carryChoose', 'visitDisciple', 'rewriteFateRoot', 'rewriteFatePhysique', 'rewriteFateRace',
  'strikeCalamity', 'challengeCultivator', 'hardReset', 'importSave', 'bringBackShape', 'fightSectBout',
  'holdBreath', 'resumeBreath', 'answerDemon', 'setAsideSeed', 'readLetter', 'startTruthTrial', 'retargetAlmanac', 'answerIncense',
  'setHunt', 'setDaoPriority', 'chooseEnlightened', 'chooseBreath', 'chooseBones', 'pinChair', 'inheritOwnSect', 'setRiddleAuto', 'prepareAnswer', 'setMindAuto', 'chooseNotebook', 'setOrder', 'chooseSignature', 'makeMasterwork', 'bindRobe', 'keepBank', 'chooseFork', 'makeAppointment', 'recallRoad', 'chooseForNext', 'chooseMeridians', 'choosePrivilege', 'answerRetreat', 'useRestStop', 'setReplant', 'setDawn', 'armSpare', 'bindWorkshop', 'chooseShape', 'markSparPartner', 'spar', 'salvage', 'setApprentice', 'strikeBargain', 'chooseCustomer', 'holdListing', 'buyHeld', 'sealHeirloom',
]);

const WAITS = 'The roll is with the server. Its answer is in the Chronicle in a moment.';
/**
 * The gambles the page does not guess at in a season: it cannot know the server's dice, so a
 * breakthrough it showed as won was undone seconds later (MMJ, 2026-12-14). Pressed, each is only noted
 * and sent (rankedRecorder.ts); nothing changes until the server has rolled. Each with what the page is
 * handed meanwhile, in the shape that method answers in.
 */
export const SEASON_HELD = new Map<string, () => unknown>([
  ['attemptBreakthrough', () => null],
  ['attemptBreach', () => null],
  ['attemptDaoBreakthrough', () => null],
  ['attemptUniqueBreakthrough', () => null],
  ['attemptAscent', () => null],
  ['attemptTrial', () => null],
  ['attemptRefining', () => ({ ok: false, text: WAITS })],
  ['attemptSoulTrial', () => ({ ok: false, text: WAITS })],
  ['fuseBodies', () => false],
  ['awakenBloodline', () => false],
  ['refine', () => null],
  ['refineGu', () => false],
  ['refineGuUpward', () => false],
  ['forgeAffix', () => null],
  ['mergeWeapons', () => null],
  ['mergeAllWeapons', () => ({ tried: 0, held: 0, made: {} })],
  ['drawFortune', () => undefined],
  ['rerollFortune', () => undefined],
  ['rerollMissions', () => undefined],
]);

/**
 * Arguments as a page sends them: short strings, finite numbers, true or false, null, and plain lists
 * and objects of those a few levels deep (fair-play audit F9). Anything else is refused before replay.
 */
function plainArgs(v: unknown, depth: number): boolean {
  if (v === null || typeof v === 'boolean') return true;
  if (typeof v === 'number') return Number.isFinite(v);
  if (typeof v === 'string') return v.length <= 200;
  if (depth >= 4 || typeof v !== 'object') return false;
  if (Array.isArray(v)) return v.length <= 64 && v.every((x) => plainArgs(x, depth + 1));
  if (Object.getPrototypeOf(v) !== Object.prototype) return false;
  const entries = Object.entries(v as Record<string, unknown>);
  return entries.length <= 16 && entries.every(([, x]) => plainArgs(x, depth + 1));
}

/** Whether one argument is what the game's own types say it is (rankedArgs.ts). */
function fits(v: unknown, shape: ArgShape): boolean {
  if (typeof shape === 'number') return (CHOICES[shape] as unknown[]).includes(v);
  if (typeof shape === 'string') {
    if (shape === '0') return v === null;
    if (shape === 'b') return typeof v === 'boolean';
    // A name every object answers to ("constructor") finds something in any table.
    if (shape === 's') return typeof v === 'string' && !(v in Object.prototype);
    return typeof v === 'number' && Number.isFinite(v) && (shape !== 'w' || (Number.isInteger(v) && v >= 0));
  }
  if (Array.isArray(shape)) return shape[0] === '|' ? shape.slice(1).some((s) => fits(v, s)) : Array.isArray(v) && v.every((x) => fits(x, shape[1]));
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return false;
  const parts = v as Record<string, unknown>;
  return Object.entries(shape).every(([key, s]) => {
    const optional = key[0] === '?';
    const part = Object.hasOwn(parts, optional ? key.slice(1) : key) ? parts[optional ? key.slice(1) : key] : undefined;
    return part === undefined || part === null ? optional || (part === null && fits(null, s)) : fits(part, s);
  });
}

/** Whether these are the arguments the command takes. One left out arrives as null (JSON has no "missing"). */
function fitsCommand(op: string, args: unknown[]): boolean {
  const shapes = RANKED_ARGS[op];
  return args.length <= shapes.length && shapes.every((s, i) => {
    const optional = typeof s === 'object' && !Array.isArray(s) && '?' in s;
    const v = args[i];
    return v === undefined || v === null ? optional || (v === null && fits(null, s)) : fits(v, optional ? s['?'] : s);
  });
}

/**
 * Why this kind of command is never replayed, whatever it carries, or null. Only what a page itself
 * calls can be sent: the list is made from the pages (scripts/ranked-args.mjs), so a method the game
 * keeps for itself, such as the one that moves its clock, is refused without anyone having to think
 * of it here (security audit, 2026-12-22).
 */
export function opBlocker(op: unknown): string | null {
  if (typeof op !== 'string' || !/^[a-z][A-Za-z0-9]*$/.test(op)) return 'not a command';
  if (!SEASON_WHEEL.has(op) && !SEASON_OWN.has(op) && (BLOCKED.has(op) || BLOCKED_WORDS.test(op))) return `${op} is not allowed in a ranked season`;
  if (typeof (Game.prototype as unknown as Record<string, unknown>)[op] !== 'function') return `${op} is not a command`;
  if (!Object.hasOwn(RANKED_ARGS, op)) return `${op} is not allowed in a ranked season`;
  return null;
}

/** Why a command cannot be replayed, or null when it can. */
export function commandBlocker(cmd: RankedCommand): string | null {
  const op = opBlocker(cmd?.op);
  if (op) return op;
  if (!Array.isArray(cmd.args) || cmd.args.length > 8) return 'bad arguments';
  if (JSON.stringify(cmd.args).length > 4_000) return 'arguments too long';
  // A profile's own words are longer than any other argument (BIO_MAX).
  const bio = cmd.op === 'setBio' && cmd.args.length === 1 && typeof cmd.args[0] === 'string' && cmd.args[0].length <= BIO_MAX;
  if (!bio && !plainArgs(cmd.args, 0)) return 'bad arguments';
  if (!fitsCommand(cmd.op, cmd.args)) return 'bad arguments';
  if (!Number.isFinite(cmd.at)) return 'no time';
  return null;
}

/**
 * A stable hash of the state (FNV-1a over its JSON), its seed left out. The page is told whether its
 * hash agreed: with the seed in it, a page could try seeds against that answer until it knew the
 * server's dice (security audit, 2026-12-22).
 */
export function hashState(state: GameState): string {
  const json = JSON.stringify({ ...state, rng: { seed: 0 } });
  let h = 0x811c9dc5;
  for (let i = 0; i < json.length; i++) {
    h ^= json.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** Why a choice cannot begin a season character, or null. */
export function choiceBlocker(c: RankedChoice): string | null {
  if (!c || typeof c.name !== 'string' || !c.name.trim() || c.name.trim().length > NAME_MAX) return 'a name of 1 to 24 letters';
  // Everyone reads it on the board: no unseen characters, none that turn the line round, and something to see.
  if (/[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Zl}\p{Zp}]/u.test(c.name.replace(/\u200d/g, '')) || !/[\p{L}\p{N}\p{P}\p{S}]/u.test(c.name.replace(/[\u115f\u1160\u2800\u3164\uffa0]/g, ''))) return 'a name of 1 to 24 letters';
  if (c.gender !== 'male' && c.gender !== 'female') return 'a gender';
  if (!(MARTIAL_PATHS as readonly string[]).includes(c.path)) return 'a martial path';
  return null;
}

/**
 * A season character, made as the creation screen makes one but with the season's one fate
 * (data/rankedStart.ts): a first life, a human, no legacy, and no roll at birth, so every season
 * cultivator starts the same. The server's seed is the rest of the life's luck. Its manual
 * is the starter that best suits the root; the player may change it with `setManual` in the first
 * segment, as on any first day.
 */
export function newRankedCharacter(seed: number, now: number, choice: RankedChoice): { state: GameState; json: string; hash: string } {
  const why = choiceBlocker(choice);
  if (why) throw new Error(`Choose ${why}.`);
  return onSeasonDays(() => withClock(() => now, () => {
    const state = createInitialState(seed, now);
    const { root, physique, luck } = seasonStart();
    const manual = [...STARTER_MANUALS].sort((a, b) => manualCompatibility(root, b).mult - manualCompatibility(root, a).mult)[0];
    const game = new Game(state, 'ranked');
    // Marked before the first life begins, so the season's rules hold in it and every life after.
    state.legacy.seasonal = true;
    game.createCharacter({ name: choice.name.trim(), gender: choice.gender, root, physique, luck, manual: MANUALS[manual] ? manual : STARTER_MANUALS[0], path: choice.path, race: 'human' });
    game.update(now);
    const json = serialize(game.state);
    return { state: game.state, json, hash: hashState(deserialize(json)) };
  }));
}

/**
 * Tick a game from `now` to `target` as the page's loop does: frames while present, one catch-up when away.
 * `stop` is asked after each frame, and may end it early.
 */
function stepTo(game: Game, now: number, target: number, stop: (at: number) => boolean = () => false): number {
  if (target - now > RANKED_AWAY_MS) {
    game.update(target);
    return target;
  }
  while (now < target) {
    now = Math.min(target, now + RANKED_FRAME_MS);
    game.update(now);
    if (stop(now)) return now;
  }
  return now;
}

export interface SegmentResult {
  /** What the replay reached, stored as the next revision whatever the page claimed. */
  json: string;
  hash: string;
  /**
   * Whether the page's hash agreed. With the seed kept from the page this is rare, and never an
   * accusation: the page takes the server's state (`forPlayer`) in place of its own either way.
   */
  matched: boolean;
  /** Commands that could not run, in order, with why. They are skipped, not fatal. */
  refused: { index: number; why: string }[];
  realm: number;
  stage: number;
  /** The firsts this cultivator could claim and the deeds it has done, read from the replay (seasonMarks.ts). */
  marks: { firsts: string[]; deeds: string[] };
  /**
   * Where the replay stopped because the request's time was up, or null when the whole segment was replayed.
   * Every command before it has been done and none from it on, so `segmentLeft` finds the rest.
   */
  stoppedAt: number | null;
  /** The storm of a breakthrough in this segment, for the page to show: it lives in memory, not in the state. */
  tribulation: TribulationReport | null;
}

/**
 * Why what was sent is not a segment at all, or null. Checked before anything stored is read
 * (fair-play audit F9): an id, a whole revision, a time, and a list of commands each with a name,
 * a time and a list of arguments.
 */
export function segmentShapeBlocker(seg: unknown): string | null {
  const g = seg as Partial<RankedSegment> | null;
  if (!g || typeof g !== 'object' || typeof g.id !== 'string' || !/^[A-Za-z0-9_-]{8,64}$/.test(g.id)) return 'a segment needs an id';
  if (!Number.isInteger(g.base) || (g.base as number) < 0) return 'a segment needs a revision';
  if (!Number.isFinite(g.endAt)) return 'a segment needs an end';
  if (g.hash !== undefined && (typeof g.hash !== 'string' || g.hash.length > 64)) return 'a segment needs a hash';
  if (!Array.isArray(g.commands) || g.commands.length > RANKED_MAX_COMMANDS) return 'too many commands';
  for (const c of g.commands) {
    if (!c || typeof c !== 'object' || typeof c.op !== 'string' || c.op.length > 64 || !Number.isFinite(c.at) || !Array.isArray(c.args)) return 'not a command';
  }
  return null;
}

/** The most refusals one answer names: the page only needs to know there were some. */
const REFUSED_MAX = 20;

/** Totals a command must leave as numbers. Not one of them can be anything else in honest play. */
function soundTotals(s: GameState): boolean {
  return Number.isFinite(s.spiritStones) && Number.isFinite(s.player.cultivation) && Number.isFinite(s.player.qi) && Number.isFinite(s.legacy.imprints) && (!s.sect || Number.isFinite(s.sect.contribution)) && Object.values(s.bank).every(Number.isFinite);
}

/**
 * The stored state with the server's own fresh dice. Asked anew each time, a request says nothing of
 * how the next one will roll: play tried, seen to go badly and sent again otherwise is a new throw.
 */
function reseeded(json: string, seed: number | undefined): GameState {
  const state = deserialize(json);
  if (seed !== undefined) state.rng = { seed };
  return state;
}

/** How much late play is still taken. The tally is in the season character's own state, which only the server keeps. */
function lateLeft(state: GameState, serverNow: number): number {
  const was = state.seasonLate;
  return was ? Math.min(LATE_PLAY_MS, was.leftMs + (Math.max(0, serverNow - was.at) * LATE_PLAY_MS) / LATE_BACK_MS) : LATE_PLAY_MS;
}

/** A stretch of late play done: it comes off the allowance. */
function spendLate(state: GameState, playedMs: number, serverNow: number): void {
  state.seasonLate = { leftMs: lateLeft(state, serverNow) - Math.min(LATE_GAP_MS, Math.max(0, playedMs)), at: serverNow };
}

/** Why a segment cannot be replayed on this revision at all, or null. */
export function segmentBlocker(seg: RankedSegment, revision: number, lastAt: number, serverNow: number): string | null {
  const shape = segmentShapeBlocker(seg);
  if (shape) return shape;
  if (seg.base !== revision) return 'built on an old revision';
  if (!Number.isFinite(seg.endAt) || seg.endAt < lastAt) return 'ends before the last revision';
  if (seg.endAt > serverNow) return 'ends after the server’s now';
  if (seg.endAt - lastAt > RANKED_MAX_SPAN_MS) return 'too long: send segments more often';
  if (!Array.isArray(seg.commands) || seg.commands.length > RANKED_MAX_COMMANDS) return 'too many commands';
  let at = lastAt;
  for (const c of seg.commands) {
    if (!c || !Number.isFinite(c.at) || c.at < at || c.at > seg.endAt) return 'commands out of order or out of the segment';
    at = c.at;
  }
  return null;
}

/**
 * Replay a segment on the stored revision: from `lastAt`, each command at its time, then on to
 * `endAt`. The server calls it after `segmentBlocker`; the page calls it to know the hash it will send.
 *
 * With a `budgetMs`, a segment too heavy for one request stops part of the way (`stoppedAt`): the server
 * stores that and the page sends the same segment again. Four minutes of a strong cultivator's play was
 * past the CPU limit by itself, so it could never be taken (2026-12-15).
 *
 * `serverNow` is when it arrived: actions older than `LATE_AFTER_MS` by then are taken only as far as the
 * allowance goes (`lateLeft`). Left out, as when the page replays its own, nothing is late.
 */
export function replaySegment(revisionJson: string, lastAt: number, seg: RankedSegment, budgetMs = Infinity, elapsed: () => number = () => performance.now(), seed?: number, serverNow?: number): SegmentResult {
  const started = elapsed();
  let now = lastAt;
  let doneTo = lastAt;
  // Only strictly after the last command done, so none is done twice, and on a whole millisecond, as it is stored.
  const spent = (at: number) => budgetMs !== Infinity && at > doneTo && at < seg.endAt && Number.isInteger(at) && elapsed() - started >= budgetMs;
  return onSeasonDays(() => withClock(() => now, () => {
    const game = new Game(reseeded(revisionJson, seed), 'ranked');
    const refused: SegmentResult['refused'] = [];
    const refuse = (index: number, why: string) => {
      if (refused.length < REFUSED_MAX) refused.push({ index, why });
    };
    let stopped = false;
    let takenTo = lastAt;
    for (const [index, cmd] of seg.commands.entries()) {
      const isLate = serverNow !== undefined && serverNow - cmd.at > LATE_AFTER_MS;
      // Before the time is stepped to it: what is not taken leaves a time away, not hours of being there.
      if (isLate && !(lateLeft(game.state, serverNow) > 0)) {
        refuse(index, LATE_PLAY);
        continue;
      }
      now = stepTo(game, now, cmd.at, spent);
      stopped = spent(now);
      // Only what was played of it: stopped part of the way, the rest is counted when it comes again.
      if (isLate) spendLate(game.state, now - takenTo, serverNow);
      if (stopped) break;
      doneTo = takenTo = cmd.at;
      const why = commandBlocker(cmd);
      if (why) {
        refuse(index, why);
        continue;
      }
      try {
        (game as unknown as Record<string, (...a: unknown[]) => unknown>)[cmd.op](...cmd.args);
      } catch (e) {
        // Never the engine's own words: they can carry what the player is not shown.
        void e;
        refuse(index, 'failed');
      }
      if (!soundTotals(game.state)) {
        // A command that leaves a purse or a pack as something other than a number is no play of ours:
        // nothing after it can be trusted, so the segment stands as it began.
        throw new Error('unsound');
      }
      game.update(now);
    }
    if (!stopped) now = stepTo(game, now, seg.endAt, spent);
    const json = serialize(game.state);
    // Hashed as it will be read back, so the page and the server compare like with like.
    const hash = hashState(deserialize(json));
    return { json, hash, matched: hash === seg.hash, refused, realm: game.state.player.realm, stage: game.state.player.stage, marks: seasonMarks(game.state), stoppedAt: now < seg.endAt ? now : null, tribulation: game.tribulationReport };
  }));
}

/** How long one request goes on replaying play before it stores what it has and asks for the rest. */
export const RANKED_PLAY_BUDGET_MS = 400;

/**
 * What is left of a segment the server has already replayed up to `lastAt` (`replaySegment`, `stoppedAt`).
 * A page never sends a command from before the last revision, so any there are were done already.
 */
export function segmentLeft(seg: RankedSegment, lastAt: number): RankedSegment {
  return { ...seg, commands: seg.commands.filter((c) => c.at >= lastAt) };
}

/** Time away is caught up a piece this long at a time, as many as one request has the time for. */
export const RANKED_AWAY_CHUNK_MS = 5 * 60_000;
/**
 * How long one request goes on starting pieces. A fixed three hours was nothing for a new cultivator and
 * past the server's CPU limit for a strong one, who then never synced again (2026-12-15). Well under that
 * limit (two seconds), which also pays for starting up, reading the state and storing it.
 */
export const RANKED_AWAY_BUDGET_MS = 300;

/**
 * The first piece of a long time away before a segment's first action, or null when the segment can be
 * replayed as it is. In one request, ten hours away was past the server's CPU limit, and a character
 * left overnight could never sync again (2026-12-12). The server stores each piece and asks for the
 * same segment again. Time past the most the game counts is passed over, not gathered piece by piece.
 * At least one piece is always done, so every request moves the character on. `elapsed` is for tests.
 */
export function awayStep(full: string, lastAt: number, seg: RankedSegment, elapsed: () => number = () => performance.now(), seed?: number): { json: string; hash: string; lastAt: number } | null {
  const until = seg.commands[0]?.at ?? seg.endAt;
  if (!(until - lastAt > RANKED_AWAY_CHUNK_MS)) return null;
  const from = Math.max(lastAt, until - MAX_OFFLINE_SEC * 1000);
  const started = elapsed();
  let now = from;
  return onSeasonDays(() => withClock(() => now, () => {
    const state = reseeded(full, seed);
    state.lastUpdate = Math.max(state.lastUpdate, from);
    const game = new Game(state, 'ranked');
    do {
      const left = until - now;
      // A last scrap too short to count as time away goes with the piece before it.
      now = left < RANKED_AWAY_CHUNK_MS + RANKED_AWAY_MS ? until : now + RANKED_AWAY_CHUNK_MS;
      game.update(now);
    } while (now < until && elapsed() - started < RANKED_AWAY_BUDGET_MS);
    const json = serialize(game.state);
    return { json, hash: hashState(deserialize(json)), lastAt: now };
  }));
}

/**
 * The state as the player may see it: the same, with the random seed taken out (the season's seeds are
 * shown only once it is over). The page draws its own rolls meanwhile; the server's replay decides.
 */
export function forPlayer(json: string): string {
  const state = deserialize(json);
  state.rng = { seed: 0 };
  return serialize(state);
}
