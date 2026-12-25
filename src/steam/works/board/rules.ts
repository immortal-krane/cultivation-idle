// The game that the people of this world play at noon, in cellars, over soup: xiangqi, whole, by its real rules. Nothing here knows
// of a person, a page or a save; run.ts has the game at a table, think.ts whoever sits across.
//
// A square is a number, 0 to 89: nine files a to i from the left as red sits, ten ranks 0 to 9 from red's side, rank * 9 + file. Its
// name is a letter and a figure ("e0", red's general). A move is two of them ("b2e2"), as players of it write them everywhere.
// A position in words is the common one: ranks from the far side to red's, capitals red, figures empty points, "w" or "b" to move.

export type Side = 1 | -1;
export const RED = 1, BLACK = -1;
/** The seven kinds. On the board red's are these numbers and black's the same below nothing; 0 is an empty point. */
export const GENERAL = 1, GUARD = 2, ELEPHANT = 3, HORSE = 4, WAGON = 5, CANNON = 6, SOLDIER = 7;
export const SQUARES = 90;
export const START = 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w';
const LETTERS = '.kabnrcp';

export interface Board {
  at: Int8Array;
  side: Side;
  /** Where the two generals are: red's, black's. */
  red: number;
  black: number;
  /** Two numbers that stand for the position, whose turn it is with it. */
  a: number;
  b: number;
}
/** from * 90 + to. */
export type Move = number;
export const moveOf = (from: number, to: number): Move => from * SQUARES + to;
export const fromOf = (m: Move): number => (m / SQUARES) | 0;
export const toOf = (m: Move): number => m % SQUARES;
export const fileOf = (sq: number): number => sq % 9;
export const rankOf = (sq: number): number => (sq / 9) | 0;
const nameOf = (sq: number): string => 'abcdefghi'[fileOf(sq)] + rankOf(sq);
export const write = (m: Move): string => nameOf(fromOf(m)) + nameOf(toOf(m));
/** A move from its name, or -1 when it is none. */
export function read(name: string): Move {
  if (!/^[a-i]\d[a-i]\d$/.test(name)) return -1;
  const sq = (i: number): number => Number(name[i + 1]) * 9 + name.charCodeAt(i) - 97;
  return moveOf(sq(0), sq(2));
}

// ---- Where each kind goes from each point, worked out once

const on = (f: number, r: number): boolean => f >= 0 && f < 9 && r >= 0 && r < 10;
const all = <T>(make: (sq: number) => T): T[] => Array.from({ length: SQUARES }, (_, sq) => make(sq));
const DIRS = [[0, 1], [0, -1], [-1, 0], [1, 0]];
const SLANT = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
/** The next point in one of four directions, by direction * 90 + point, or -1 at the edge. */
export const STEP = new Int8Array(4 * SQUARES).fill(-1);
all((sq) => DIRS.forEach(([f, r], d) => { if (on(fileOf(sq) + f, rankOf(sq) + r)) STEP[d * SQUARES + sq] = sq + r * 9 + f; }));
const palace = (sq: number): boolean => fileOf(sq) >= 3 && fileOf(sq) <= 5 && (rankOf(sq) <= 2 || rankOf(sq) >= 7);
const home = (sq: number): Side => (rankOf(sq) <= 4 ? RED : BLACK);
const goes = (ways: number[][], ok: (sq: number, to: number) => boolean): number[][] => all((sq) => ways.filter(([f, r]) => on(fileOf(sq) + f, rankOf(sq) + r)).map(([f, r]) => sq + r * 9 + f).filter((to) => ok(sq, to)));
// A general and a guard stay in their palace, an elephant on its own side of the river: each stands where it may, so only the end is asked.
const GENERAL_TO = goes(DIRS, (sq, to) => palace(sq) && palace(to));
const GUARD_TO = goes(SLANT, (sq, to) => palace(sq) && palace(to));
/** Pairs: the point that must be empty, and where it comes to. */
const ELEPHANT_TO = goes(SLANT.map(([f, r]) => [f * 2, r * 2]), (sq, to) => home(sq) === home(to)).map((l, sq) => l.flatMap((to) => [(sq + to) / 2, to]));
const JUMPS = [[1, 2], [-1, 2], [1, -2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]];
const leg = (f: number, r: number): number => (Math.abs(r) === 2 ? (r / 2) * 9 : f / 2);
const HORSE_TO = all((sq) => JUMPS.filter(([f, r]) => on(fileOf(sq) + f, rankOf(sq) + r)).flatMap(([f, r]) => [sq + leg(f, r), sq + r * 9 + f]));
/** The other way round: the leg of a horse that stands there and looks here, and where it stands. */
const HORSE_FROM = all((sq) => JUMPS.filter(([f, r]) => on(fileOf(sq) + f, rankOf(sq) + r)).flatMap(([f, r]) => { const from = sq + r * 9 + f; return [from + leg(-f, -r), from]; }));
const soldierTo = (side: Side): number[][] => goes([[0, side], [-1, 0], [1, 0]], (sq, to) => rankOf(sq) !== rankOf(to) || home(sq) !== side);
const SOLDIER_TO: Record<Side, number[][]> = { 1: soldierTo(RED), [-1]: soldierTo(BLACK) };

// ---- A position

const PIECES = 15;
/** Numbers that look like chance and are the same on every machine. */
function scatter(seed: number): Int32Array {
  let x = seed;
  return new Int32Array(PIECES * SQUARES + 1).map(() => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return x; });
}
const ONE = scatter(0x2545f491), TWO = scatter(0x1b873593), TURN = PIECES * SQUARES;
const slot = (piece: number, sq: number): number => (piece + 7) * SQUARES + sq;

/** A position from its words, or null when they are none: each side one general in its palace, and nothing where it cannot stand. */
export function parse(words: string): Board | null {
  const [rows = '', turn = 'w'] = words.split(' ');
  const ranks = rows.split('/');
  if (ranks.length !== 10) return null;
  const at = new Int8Array(SQUARES);
  const kings = [-1, -1];
  for (let i = 0; i < 10; i++) {
    let f = 0;
    for (const c of ranks[i]) {
      if (/\d/.test(c)) { f += Number(c); continue; }
      const kind = LETTERS.indexOf(c.toLowerCase()), side: Side = c === c.toLowerCase() ? BLACK : RED;
      if (kind < 1 || f > 8) return null;
      const sq = (9 - i) * 9 + f++;
      if (kind === GENERAL) { const k = side === RED ? 0 : 1; if (kings[k] >= 0 || !palace(sq) || home(sq) !== side) return null; kings[k] = sq; }
      if (kind === GUARD && (!palace(sq) || home(sq) !== side) || kind === ELEPHANT && home(sq) !== side) return null;
      at[sq] = kind * side;
    }
    if (f !== 9) return null;
  }
  if (kings[0] < 0 || kings[1] < 0) return null;
  const b: Board = { at, side: turn === 'b' ? BLACK : RED, red: kings[0], black: kings[1], a: 0, b: 0 };
  for (let sq = 0; sq < SQUARES; sq++) if (at[sq]) { b.a ^= ONE[slot(at[sq], sq)]; b.b ^= TWO[slot(at[sq], sq)]; }
  if (b.side === BLACK) { b.a ^= ONE[TURN]; b.b ^= TWO[TURN]; }
  return b;
}
export function words(b: Board): string {
  const ranks: string[] = [];
  for (let r = 9; r >= 0; r--) ranks.push(Array.from(b.at.subarray(r * 9, r * 9 + 9), letter).join('').replace(/\.+/g, (x) => String(x.length)));
  return `${ranks.join('/')} ${b.side === RED ? 'w' : 'b'}`;
}
/** One letter for what stands on a point: capitals red, small letters black, a full stop for nothing. */
export const letter = (piece: number): string => (piece > 0 ? LETTERS[piece].toUpperCase() : LETTERS[-piece]);

/** Make a move, legal or not. What it took, or 0. */
export function make(b: Board, m: Move): number {
  const from = fromOf(m), to = toOf(m), p = b.at[from], took = b.at[to];
  b.at[to] = p; b.at[from] = 0;
  if (p === GENERAL) b.red = to; else if (p === -GENERAL) b.black = to;
  const x = slot(p, from), y = slot(p, to);
  b.a ^= ONE[x] ^ ONE[y] ^ ONE[TURN]; b.b ^= TWO[x] ^ TWO[y] ^ TWO[TURN];
  if (took) { const z = slot(took, to); b.a ^= ONE[z]; b.b ^= TWO[z]; }
  b.side = -b.side as Side;
  return took;
}
export function unmake(b: Board, m: Move, took: number): void {
  const from = fromOf(m), to = toOf(m), p = b.at[to];
  b.at[from] = p; b.at[to] = took;
  if (p === GENERAL) b.red = from; else if (p === -GENERAL) b.black = from;
  const x = slot(p, from), y = slot(p, to);
  b.a ^= ONE[x] ^ ONE[y] ^ ONE[TURN]; b.b ^= TWO[x] ^ TWO[y] ^ TWO[TURN];
  if (took) { const z = slot(took, to); b.a ^= ONE[z]; b.b ^= TWO[z]; }
  b.side = -b.side as Side;
}

/** Whether this side's general could be taken now. Two generals who see each other down an open file count as that, for both. */
export function inCheck(b: Board, side: Side): boolean {
  const { at } = b, k = side === RED ? b.red : b.black;
  for (let d = 0; d < 4; d++) {
    let sq = STEP[d * SQUARES + k], first = true;
    while (sq >= 0) {
      const p = at[sq] * -side; // theirs are above nothing
      if (p) {
        if (first) {
          if (p === WAGON || d < 2 && p === GENERAL) return true;
          first = false;
        } else { if (p === CANNON) return true; break; }
      }
      sq = STEP[d * SQUARES + sq];
    }
  }
  const h = HORSE_FROM[k];
  for (let i = 0; i < h.length; i += 2) if (at[h[i + 1]] === HORSE * -side && !at[h[i]]) return true;
  // Their soldiers come from ahead of the general, or from beside him.
  const ahead = STEP[(side === RED ? 0 : 1) * SQUARES + k];
  return at[ahead] === SOLDIER * -side || at[k - 1] === SOLDIER * -side || at[k + 1] === SOLDIER * -side;
}

/** Every move of the side whose turn it is, whether or not it leaves the general open. `taking`: only those that take something. */
export function moves(b: Board, taking = false, out: Move[] = []): Move[] {
  const { at, side } = b;
  for (let from = 0; from < SQUARES; from++) {
    const kind = at[from] * side;
    if (kind <= 0) continue;
    const base = from * SQUARES;
    if (kind === WAGON || kind === CANNON) {
      for (let d = 0; d < 4; d++) {
        let sq = STEP[d * SQUARES + from];
        while (sq >= 0 && !at[sq]) { if (!taking) out.push(base + sq); sq = STEP[d * SQUARES + sq]; }
        if (sq >= 0 && kind === CANNON) { do sq = STEP[d * SQUARES + sq]; while (sq >= 0 && !at[sq]); }
        if (sq >= 0 && at[sq] * side < 0) out.push(base + sq);
      }
    } else if (kind === HORSE || kind === ELEPHANT) {
      const to = kind === HORSE ? HORSE_TO[from] : ELEPHANT_TO[from];
      for (let i = 0; i < to.length; i += 2) { if (at[to[i]]) continue; const x = at[to[i + 1]] * side; if (taking ? x < 0 : x <= 0) out.push(base + to[i + 1]); }
    } else {
      const to = kind === SOLDIER ? SOLDIER_TO[side][from] : kind === GUARD ? GUARD_TO[from] : GENERAL_TO[from];
      for (const sq of to) { const x = at[sq] * side; if (taking ? x < 0 : x <= 0) out.push(base + sq); }
    }
  }
  return out;
}
/** Those that may really be made. */
export function legal(b: Board): Move[] {
  const { side } = b;
  return moves(b).filter((m) => { const took = make(b, m), ok = !inCheck(b, side); unmake(b, m, took); return ok; });
}
/** How many ways a game can go on for so many moves: only to prove `legal` by the numbers that are known. */
export function perft(b: Board, depth: number): number {
  if (depth <= 0) return 1;
  const { side } = b;
  let n = 0;
  for (const m of moves(b)) { const took = make(b, m); if (!inCheck(b, side)) n += perft(b, depth - 1); unmake(b, m, took); }
  return n;
}

// ---- A whole game: how it stands, and when it is over

/** `mate`: in check with no way out. `stuck`: no move left, which loses as well. `chased`: the same check for the third time, which loses for whoever gives it. */
export type End = { by: 'mate' | 'stuck' | 'chased'; won: Side } | { by: 'again' | 'fifty' | 'bare'; won: 0 };
export const FIFTY = 100;
interface Stood { a: number; b: number; checks: boolean }
export interface Played {
  board: Board;
  moves: Move[];
  /** Every position there was, the first one too, and whether the move that led to it gave check. */
  stood: Stood[];
  /** Moves since something was last taken, both sides counted. */
  quiet: number;
  /** What was taken, in its order. */
  took: number[];
}
export const begin = (board: Board): Played => ({ board, moves: [], stood: [{ a: board.a, b: board.b, checks: false }], quiet: 0, took: [] });
/** Make a move that is known to be legal. */
export function play(p: Played, m: Move): void {
  const took = make(p.board, m);
  p.moves.push(m);
  p.quiet = took ? 0 : p.quiet + 1;
  if (took) p.took.push(took);
  p.stood.push({ a: p.board.a, b: p.board.b, checks: inCheck(p.board, p.board.side) });
}
/**
 * How it ended, or null while it goes on. The third time that one position stands, the moves since the first are looked at: whoever gave
 * check with every one of theirs, and the other did not, has lost. Any other repeating is a draw; hunting a piece round and round is
 * not told apart from it, though strict tables do.
 */
export function endOf(p: Played): End | null {
  const { board, stood } = p, mover = board.side;
  if (!legal(board).length) return { by: inCheck(board, mover) ? 'mate' : 'stuck', won: -mover as Side };
  const last = stood.length - 1, same: number[] = [];
  for (let i = last; i >= 0 && last - i <= p.quiet; i -= 2) if (stood[i].a === stood[last].a && stood[i].b === stood[last].b) same.push(i);
  if (same.length >= 3) {
    const every = (from: number): boolean => { for (let i = from; i > same[2]; i -= 2) if (!stood[i].checks) return false; return true; };
    const they = every(last), mine = every(last - 1);
    return they === mine ? { by: 'again', won: 0 } : { by: 'chased', won: they ? mover : -mover as Side };
  }
  if (p.quiet >= FIFTY) return { by: 'fifty', won: 0 };
  return board.at.some((x) => Math.abs(x) >= HORSE) ? null : { by: 'bare', won: 0 };
}
/** A game from its first position and its moves as they are written down, one after the other. Null when one of them cannot be made. */
export function replay(first: string, written: string): Played | null {
  const board = parse(first);
  if (!board || written.length % 4) return null;
  const p = begin(board);
  for (let i = 0; i < written.length; i += 4) {
    const m = read(written.slice(i, i + 4));
    if (m < 0 || !legal(board).includes(m)) return null;
    play(p, m);
  }
  return p;
}
