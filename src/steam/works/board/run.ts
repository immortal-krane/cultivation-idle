// A game at a board of the world, from sitting down to getting up (data/steamWorks.ts, BoardDef). A game is the hand that was given,
// whose the red pieces are, one number and the moves that were made: from those everything can be set up again, whoever sits across thinks
// the same thoughts again, and nothing else is saved. One game stands with each of them for as long as one likes.
//
// What it is worth is small: a good game, won or lost, pleases whoever it was played with, once on any day and BOARD_REGARD times at
// most; a first win may leave something. No silver, and nothing for a game thrown away.
import { BOARD_LONGEST, BOARD_REGARD, BOARDS_A_DAY, GOOD_GAME, type BoardDef, type BoardPlayer, type BoardStudy, type Handicap } from '../../../data/steamWorks';
import type { GameContext, GameState } from '../../../engine/state';
import { RANKED } from '../../../engine/systems/blessing';
import { takeStep, walkDay } from '../../../engine/systems/known';
import { gainAt } from '../../../engine/systems/knownGain';
import { bondToday, GIFTS_MOST, noteBond } from '../../../engine/systems/world/bond';
import { isKey, WORLD_MOST, type BoardSeat } from '../../../engine/systems/world/state';
import type { Ask } from '../../spots/types';
import { BLACK, endOf, legal, read, RED, replay, START, write, type End, type Move, type Played, type Side } from './rules';
import { decideNow, hash, think, type Mind, type Thinking, type Thought } from './think';

export type Def = BoardDef<Ask>;
export type Player = BoardPlayer<Ask>;
/** What stands on the board at the beginning when whoever gives something plays red, and so begins. The left one of a pair is taken off. */
export const WITHOUT: Record<Handicap, string> = {
  even: START, horse: START.replace('/RNB', '/R1B'), cannon: START.replace('/1C5C1/9/R', '/7C1/9/R'), wagon: START.replace('/RNB', '/1NB'), horses: START.replace('/RNBAKABNR', '/R1BAKAB1R'),
};
export const HANDS = Object.keys(WITHOUT) as Handicap[];

/** The most positions looked at before the client is answered, and asks again. Counted, not timed: see think.test.ts. */
export const STEP_NODES = 6000;
/** For each look ahead so many positions in all, which a move seldom needs. */
const NODES = [0, 1500, 6000, 18000, 36000, 60000];
export const mindOf = (p: Player): Mind => ({ depth: p.sees, nodes: NODES[p.sees], miss: p.misses, attack: p.attack, guard: p.guard, greed: p.greed, keep: p.keep });

// ---- The records

const NONE: BoardSeat = { won: 0, even: 0, lost: 0, drawn: 0, fine: 0, pleased: 0, day: 0, today: 0, now: '' };
const seatName = (key: string, who: string): string => `${key}.${who}`;
export const seatOf = (s: GameState, key: string, who: string): BoardSeat => { const n = seatName(key, who); return Object.hasOwn(s.kept.world.boards, n) ? s.kept.world.boards[n] : NONE; };
/** How many of a table's people they have beaten; `even`: with nothing given. */
export const beaten = (s: GameState, key: string, def: Def, even = false): number => def.players.filter((p) => seatOf(s, key, p.id)[even ? 'even' : 'won'] > 0).length;
export const nameAt = (s: GameState, key: string, def: Def): string => def.names.findLast((n) => beaten(s, key, def, true) >= n.beaten)?.name ?? '';
/** For the asks of a place: so many of this board's people beaten, or this one so many times. */
export function boardAsk(s: GameState, key: string, of: number, who?: string): boolean {
  if (who) return seatOf(s, key, who).won >= of;
  return Object.entries(s.kept.world.boards).filter(([k, b]) => k.startsWith(`${key}.`) && !k.endsWith('.day') && b.won > 0).length >= of;
}
/** Games that may still be begun on this day of the walk, whoever they are played with. */
export function gamesLeft(s: GameState, key: string, def: Def): number {
  const day = walkDay(s);
  return Math.max(0, BOARDS_A_DAY - def.players.reduce((n, p) => { const x = seatOf(s, key, p.id); return n + (x.day === day ? x.today : 0); }, 0));
}
/** A board's own day (BoardDef.day) is played as one more seat. */
export const DAY = 'day';
export const playerOf = (def: Def, who: string): Player | undefined => def.players.find((p) => p.id === (who === DAY ? def.day?.who : who));

// ---- A game

export interface Game { hand: Handicap; you: Side; seed: string; p: Played; end: End | null | 'long' }
const last = new Map<string, Game>();
/** The game that stands there, or null when there is none, or one that no rule allows (a save that somebody wrote in). Worked out once for each move. */
export function gameOf(s: GameState, key: string, who: string): Game | null {
  const { now } = seatOf(s, key, who), name = seatName(key, who), id = `${name}/${now}`;
  if (!now) return null;
  const had = last.get(id);
  if (had) return had;
  const [hand, side, seed, moves] = now.split(':');
  if (!Object.hasOwn(WITHOUT, hand)) return null;
  const p = replay(WITHOUT[hand as Handicap], moves);
  if (!p) return null;
  const g: Game = { hand: hand as Handicap, you: side === 'r' ? RED : BLACK, seed: `${name}/${seed}`, p, end: endOf(p) ?? (p.moves.length >= BOARD_LONGEST ? 'long' : null) };
  if (last.size > 8) last.clear();
  last.set(id, g);
  return g;
}
const keep = (s: GameState, key: string, who: string, to: Partial<BoardSeat>): void => { s.kept.world.boards[seatName(key, who)] = { ...seatOf(s, key, who), ...to }; };
export const yours = (g: Game): boolean => !g.end && g.p.board.side === g.you;
/** Moves of their own that they have made. */
export const made = (g: Game): number => (g.p.moves.length + (g.you === RED ? 1 : 0)) >> 1;

/** Why no new game is begun with them, or null. Who is there at all is for the page to say. */
export function sitWhy(s: GameState, key: string, def: Def, who: string, hand: string): string | null {
  const p = playerOf(def, who), name = seatName(key, who);
  if (s.legacy.seasonal) return RANKED;
  if (!p || !(who === DAY ? hand === def.day?.without : hand === 'even' || !!p.gives?.includes(hand as Handicap))) return 'Nobody here offers that.';
  if (!isKey(name) || (!Object.hasOwn(s.kept.world.boards, name) && Object.keys(s.kept.world.boards).length >= WORLD_MOST)) return 'There is no room in your memory for one more game.';
  if (gameOf(s, key, who)) return 'There is a game standing already.';
  if (who === DAY) return seatOf(s, key, DAY).day === walkDay(s) && seatOf(s, key, DAY).today ? 'You have had your board today.' : null;
  return gamesLeft(s, key, def) ? null : 'That is enough for one day. You have begun to see soldiers in the noodles.';
}
/** Sit down. Whoever gives something plays red and begins; an even game is red's by turns, and the first time theirs. */
export function sit(g: GameContext, key: string, def: Def, who: string, hand: string): Game | null {
  const s = g.state;
  if (sitWhy(s, key, def, who, hand)) return null;
  const had = seatOf(s, key, who), day = walkDay(s), games = had.won + had.lost + had.drawn;
  const red = hand === 'even' && games % 2 === 0, today = had.day === day ? had.today + 1 : 1;
  keep(s, key, who, { day, today, now: `${hand}:${red ? 'r' : 'b'}:${(day % 1e6) * 100 + Math.min(99, today)}:` });
  g.invalidate();
  return gameOf(s, key, who);
}

export interface Over { game: Game; won: Side | 0; why: End['by'] | 'long' | 'laid' | 'agreed'; moves: number; said: string[]; place?: number }
/** The game is over: what it leaves, and the board is cleared. */
function finish(g: GameContext, key: string, def: Def, who: string, game: Game, won: Side | 0, why: Over['why']): Over {
  const s = g.state, had = seatOf(s, key, who), p = playerOf(def, who)!, mine = won === game.you, said: string[] = [], n = made(game);
  const to: Partial<BoardSeat> = { now: '' };
  if (mine) to.won = had.won + 1; else if (won) to.lost = had.lost + 1; else to.drawn = had.drawn + 1;
  if (mine && game.hand === 'even') to.even = had.even + 1;
  const over: Over = { game, won, why, moves: n, said };
  if (who === DAY) {
    over.place = mine ? 1 : 1 + def.day!.rivals.filter((r) => r.lasts >= n).length;
    to.fine = had.fine ? Math.min(had.fine, over.place) : over.place;
  } else if (p.person && (mine || n >= GOOD_GAME) && why !== 'chased') {
    // Under their own seat for it, so that no number of games makes family of anybody.
    const at = `${def.place}.${p.person}`, day = walkDay(s);
    if (had.fine < BOARD_REGARD && had.pleased !== day + 1 && noteBond(s, at, 1, Math.max(GIFTS_MOST, s.kept.world.bonds[at]?.p ?? 0), bondToday(s, at))) Object.assign(to, { fine: had.fine + 1, pleased: day + 1 });
  }
  keep(s, key, who, to);
  const gives = who === DAY ? (over.place === 1 ? def.day!.first : undefined) : mine ? p.first : undefined;
  if (gives && takeStep(s, `${def.id}.${who}`, 1)) said.push(...gainAt(g, `${def.id}.${who}.won`, gives));
  g.invalidate();
  return over;
}
function moved(g: GameContext, key: string, def: Def, who: string, m: Move): Over | null {
  const s = g.state, { now } = seatOf(s, key, who);
  keep(s, key, who, { now: now + write(m) });
  g.invalidate();
  const game = gameOf(s, key, who)!;
  if (!game.end) return null;
  return game.end === 'long' ? finish(g, key, def, who, game, 0, 'long') : finish(g, key, def, who, game, game.end.won, game.end.by);
}
/** `at`: how many moves there were when the page was made, so that one press is one move. Null when it was no move at all. */
export function move(g: GameContext, key: string, def: Def, who: string, at: number, name: string): { over: Over | null } | null {
  const game = g.state.legacy.seasonal ? null : gameOf(g.state, key, who), m = read(name);
  if (!game || !playerOf(def, who) || !yours(game) || at !== game.p.moves.length || m < 0 || !legal(game.p.board).includes(m)) return null;
  return { over: moved(g, key, def, who, m) };
}
export function resign(g: GameContext, key: string, def: Def, who: string, at: number): Over | null {
  const game = gameOf(g.state, key, who);
  return game && playerOf(def, who) && at === game.p.moves.length ? finish(g, key, def, who, game, -game.you as Side, 'laid') : null;
}
/** Whether they would call it a draw now: not in the first moves, not while something is still being taken, and not when they like how they stand. */
export function wouldDraw(def: Def, who: string, game: Game): boolean {
  const { p } = game;
  return p.moves.length >= 40 && p.quiet >= 6 && decideNow(p, { ...mindOf(playerOf(def, who)!), depth: 2, nodes: 1500, miss: 0 }, game.seed).score > -60;
}
export function offerDraw(g: GameContext, key: string, def: Def, who: string, at: number): Over | 'no' | null {
  const game = gameOf(g.state, key, who);
  if (!game || !playerOf(def, who) || !yours(game) || at !== game.p.moves.length) return null;
  return wouldDraw(def, who, game) ? finish(g, key, def, who, game, 0, 'agreed') : 'no';
}

// ---- They think

/** One head at a time: the client has one board open. A thought that was lost is thought again, and comes out the same. */
let head: { id: string; t: Thinking } | null = null;
export function ponder(id: string, p: Played, mind: Mind, seed: string): Thought | null {
  if (head?.id !== id) head = { id, t: think(p, mind, seed) };
  const r = head.t.step(STEP_NODES);
  if (r) head = null;
  return r;
}
/** How they liked how they stood, the last time: for what they say of a mistake. Not saved, for it is only talk. */
let felt: { id: string; score: number } | null = null;
export interface Reply { move: Move; over: Over | null; slip: boolean }
/** They think on, and move when they have done: null for as long as they have not. */
export function reply(g: GameContext, key: string, def: Def, who: string): Reply | null {
  const s = g.state, game = gameOf(s, key, who), p = playerOf(def, who);
  if (!game || !p || game.end || yours(game) || s.legacy.seasonal) return null;
  const t = ponder(`${game.seed}/${game.p.moves.length}`, game.p, mindOf(p), game.seed);
  if (!t) return null;
  const slip = felt?.id === game.seed && !t.missed && t.score - felt.score >= 300 && t.score > 0;
  felt = { id: game.seed, score: t.score };
  return { move: t.move, over: moved(g, key, def, who, t.move), slip };
}

// ---- The games that somebody left standing: nothing of them is saved but that one has seen it

/** Whoever has the other side of one plays as well as anybody here can. */
const KEEN: Mind = { depth: 5, nodes: 30000 };
export interface Tried { p: Played; end: 'done' | 'not' | null; yours: boolean }
/** How a study stands after these moves, or null when they are none. */
export function tried(d: BoardStudy, moves: string): Tried | null {
  const p = replay(d.at, moves);
  if (!p) return null;
  const e = endOf(p), n = p.moves.length;
  const end = 'mate' in d.goal ? (e?.won === RED ? 'done' : e || n >= d.goal.mate * 2 - 1 ? 'not' : null) : e?.won === BLACK ? 'not' : e || n >= d.goal.hold * 2 ? 'done' : null;
  return { p, end, yours: !end && p.board.side === RED };
}
export const studyId = (def: Def, d: BoardStudy): string => `${def.id}.${d.id}`;
export function noteStudy(g: GameContext, def: Def, d: BoardStudy): boolean { const first = takeStep(g.state, studyId(def, d), 1); if (first) g.invalidate(); return first; }
export const answerTo = (d: BoardStudy, p: Played): Thought | null => ponder(`${d.id}/${p.moves.length}/${p.board.a}`, p, KEEN, d.id);
/** One of so many lines, another one with every move and every game. */
export const oneOf = (lines: string[], at: string): string => lines[hash(at) % lines.length] ?? '';
