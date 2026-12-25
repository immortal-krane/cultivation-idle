// Whoever sits across: what they see, how far, and what they are like. It looks ahead as far as `depth`, and past that until nothing
// hangs any more; it counts positions and never the clock, so the same game with the same person has the same moves on every machine.
//
// It thinks in pieces. `step(n)` looks at about n positions and stops where it is, so that whoever asks can do something else before
// asking again (measured in think.test.ts). `nodes` is the most it looks at for one move in all: then it plays the best it has.
import { ELEPHANT, CANNON, endOf, fileOf, fromOf, GENERAL, GUARD, HORSE, inCheck, legal, make, moves, play, rankOf, SOLDIER, SQUARES, toOf, unmake, WAGON, type Move, type Played, type Side } from './rules';

export interface Mind {
  /** Moves ahead, both sides counted: 1 to 5. */
  depth: number;
  /** The most positions for one move. */
  nodes: number;
  /** How many times in a hundred they do not look properly, and see only the move under their nose. */
  miss?: number;
  /** What they like, 0 to 2 each. `attack`: pieces near the other's general. `guard`: guards, elephants, and pieces at home. `greed`: whatever can be taken. `keep`: not to change anything off. */
  attack?: number;
  guard?: number;
  greed?: number;
  keep?: number;
}
/** `score`: how they think that they stand, a soldier across the river being about 200. */
export interface Thought { move: Move; score: number; nodes: number; missed: boolean }
export interface Thinking { step(budget: number): Thought | null; nodes: number }

/** Worth more than everything on the board. */
export const MATE = 30000;
export const matedSoon = (score: number): boolean => Math.abs(score) > MATE - 100;
const VALUE = [0, 0, 200, 200, 400, 900, 450, 100];
/** What a piece is worth where it stands, seen from its own side of the board. */
function worth(kind: number, f: number, r: number): number {
  const mid = Math.abs(f - 4);
  switch (kind) {
    case GENERAL: return -20 * r - 5 * mid;
    case GUARD: return r === 1 ? 10 : 0;
    case ELEPHANT: return mid === 0 ? 12 : mid === 4 ? -10 : 0;
    case HORSE: return [-30, -8, 4, 10, 20, 30, 38, 40, 26, 0][r] + 16 - mid * 6 - (r === 1 && mid === 0 ? 50 : 0);
    case WAGON: return (r === 0 ? (mid === 4 ? -24 : 0) : 6) + (r >= 5 ? 10 : 0) + (r === 8 ? 12 : 0) + 8 - mid * 2;
    case CANNON: return (mid === 0 ? 24 : 0) + (r === 9 ? 10 : 0) + (r >= 3 && r <= 6 ? 4 : 0);
    default: return r < 5 ? (r === 4 ? 10 : 0) + (mid % 4 === 0 ? 4 : 8) : r === 9 ? 20 : 100 + (4 - mid) * 12 + (r - 5) * 8;
  }
}
/** What each side's pieces are worth to this person: [theirs, the other's], by kind * 90 + point as that side sees the board. */
function tables({ attack = 0, guard = 0, greed = 0, keep = 0 }: Mind): Int16Array[] {
  return [true, false].map((own) => {
    const t = new Int16Array(8 * SQUARES);
    for (let kind = 1; kind < 8; kind++) for (let sq = 0; sq < SQUARES; sq++) {
      const f = fileOf(sq), r = rankOf(sq), big = kind >= HORSE;
      let v = VALUE[kind] + worth(kind, f, r);
      if (own) {
        if (attack && big && r >= 5) v += attack * (18 - Math.abs(f - 4) * 3);
        if (guard) v += kind === GUARD || kind === ELEPHANT ? guard * 45 : big && kind !== SOLDIER && r >= 2 && r <= 4 ? guard * 9 : 0;
        if (attack && (kind === GUARD || kind === ELEPHANT)) v -= attack * 30;
        if (keep) v += (VALUE[kind] * keep * 6) / 100;
      } else if (greed) v += (VALUE[kind] * greed * 12) / 100;
      t[kind * SQUARES + sq] = v;
    }
    return t;
  });
}
const flip = (sq: number): number => (9 - rankOf(sq)) * 9 + fileOf(sq);
const FLIP = Array.from({ length: SQUARES }, (_, sq) => flip(sq));

/** A number that is the same for the same words. */
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  return Math.imul(h, 2246822519) >>> 0;
}

const DEEP = 64, FALL = 8;
/** What was found out about a position on the way to another one: as many as this are remembered, and all forgotten after the move. */
const KNOWN = 1 << 15, EXACT = 1, LEAST = 2, MOST = 3;
/** Begin to think about the position a game has come to. There must be a legal move. `seed`: which game it is. */
export function think(game: Played, mind: Mind, seed: string): Thinking {
  // A board of its own, for a thought may be left standing half way.
  const board = { ...game.board, at: game.board.at.slice() }, { at } = board, me: Side = board.side;
  const at0 = `${seed}/${game.moves.length}`, missed = hash(at0) % 100 < (mind.miss ?? 0);
  // Whoever does not look properly sees what they take, and those who are any good at least what takes them.
  const deepest = missed ? 1 : Math.max(1, mind.depth), fall = missed && mind.depth < 3 ? 0 : FALL;
  const [own, other] = tables(mind);
  const value = (p: number, sq: number): number => { const k = p > 0 ? p : -p, x = p > 0 ? sq : FLIP[sq]; return p * me > 0 ? own[k * SQUARES + x] : -other[k * SQUARES + x]; };
  let score = 0; // as `me` sees it
  for (let sq = 0; sq < SQUARES; sq++) if (at[sq]) score += value(at[sq], sq);

  const pathA: number[] = game.stood.map((x) => x.a), pathB = game.stood.map((x) => x.b), quiet: number[] = [game.quiet];
  const lists: Move[][] = Array.from({ length: DEEP }, () => []), ranks: number[][] = Array.from({ length: DEEP }, () => []);
  const killers = new Int32Array(DEEP * 2).fill(-1), liked = new Int32Array(SQUARES * SQUARES);
  const known = { a: new Int32Array(KNOWN), b: new Int32Array(KNOWN), move: new Int32Array(KNOWN), score: new Int32Array(KNOWN), depth: new Int8Array(KNOWN), kind: new Int8Array(KNOWN) };
  const told: Thinking = { step, nodes: 0 };
  let pauseAt = 0, out = false;

  function doMove(m: Move): number {
    const from = fromOf(m), to = toOf(m), p = at[from];
    score -= value(p, from);
    const took = make(board, m);
    if (took) score -= value(took, to);
    score += value(p, to);
    pathA.push(board.a); pathB.push(board.b); quiet.push(took ? 0 : quiet[quiet.length - 1] + 1);
    return took;
  }
  function undo(m: Move, took: number, was: number): void { unmake(board, m, took); score = was; pathA.pop(); pathB.pop(); quiet.pop(); }
  /** This position has stood before, in the game or on the way here. */
  function again(): boolean {
    const n = pathA.length - 1, first = n - quiet[quiet.length - 1];
    for (let i = n - 4; i >= first && i >= 0; i -= 2) if (pathA[i] === board.a && pathB[i] === board.b) return true;
    return false;
  }
  /** The moves of this turn, the likeliest first as they are asked for. */
  function rank(ply: number, taking: boolean, best = -1): Move[] {
    const list = lists[ply], by = ranks[ply]; list.length = 0;
    moves(board, taking, list);
    for (let i = 0; i < list.length; i++) {
      const m = list[i], took = at[toOf(m)];
      by[i] = m === best ? 1e9 : took ? 1e8 + VALUE[Math.abs(took)] * 16 - VALUE[Math.abs(at[fromOf(m)])] + (Math.abs(took) === GENERAL ? 1e7 : 0) : m === killers[ply * 2] ? 9e7 : m === killers[ply * 2 + 1] ? 8e7 : liked[m];
    }
    return list;
  }
  function pick(ply: number, i: number): Move {
    const list = lists[ply], by = ranks[ply];
    let b = i;
    for (let j = i + 1; j < list.length; j++) if (by[j] > by[b]) b = j;
    const m = list[b]; list[b] = list[i]; by[b] = by[i]; list[i] = m;
    return m;
  }

  /** Only what is taken, until nothing more is worth it. */
  function settle(alpha: number, beta: number, ply: number, left: number): number {
    told.nodes++;
    const stand = score * board.side * me;
    if (stand >= beta || !left || ply >= DEEP - 1) return stand;
    let a = Math.max(alpha, stand);
    const side = board.side, n = rank(ply, true).length;
    for (let i = 0; i < n; i++) {
      const m = pick(ply, i), was = score;
      if (stand + VALUE[Math.abs(at[toOf(m)])] + 260 < a) continue;
      const took = doMove(m);
      if (!inCheck(board, side)) {
        const v = -settle(-beta, -a, ply + 1, left - 1);
        if (v > a) a = v;
      }
      undo(m, took, was);
      if (a >= beta) return a;
    }
    return a;
  }
  function* search(depth: number, alpha: number, beta: number, ply: number): Generator<void, number> {
    const side = board.side, check = inCheck(board, side);
    // Somebody who goes on giving the same check loses by it; other repeating is a draw.
    if (again()) return check ? 400 : 0;
    const d = check && ply < deepest * 2 ? depth + 1 : depth;
    if (d <= 0 || ply >= DEEP - 2) return fall ? settle(alpha, beta, ply, fall) : (told.nodes++, score * side * me);
    if (++told.nodes >= pauseAt) yield;
    if (told.nodes >= mind.nodes) { out = true; return 0; }
    const at1 = board.a & (KNOWN - 1), had = known.kind[at1] && known.a[at1] === board.a && known.b[at1] === board.b ? known.kind[at1] : 0;
    if (had && known.depth[at1] >= d) {
      const v = known.score[at1];
      if (had === EXACT || (had === LEAST ? v >= beta : v <= alpha)) return v;
    }
    let a = alpha, best = -MATE + ply, any = false, bestMove = -1;
    const n = rank(ply, false, had ? known.move[at1] : -1).length;
    for (let i = 0; i < n; i++) {
      const m = pick(ply, i), was = score, took = doMove(m);
      if (inCheck(board, side)) { undo(m, took, was); continue; }
      let v: number;
      if (!any) v = -(yield* search(d - 1, -beta, -a, ply + 1));
      else { v = -(yield* search(d - 1, -a - 1, -a, ply + 1)); if (!out && v > a && v < beta) v = -(yield* search(d - 1, -beta, -a, ply + 1)); }
      any = true;
      undo(m, took, was);
      if (out) return 0;
      if (v > best) { best = v; bestMove = m; }
      if (v > a) a = v;
      if (a >= beta) {
        if (!took) { if (killers[ply * 2] !== m) { killers[ply * 2 + 1] = killers[ply * 2]; killers[ply * 2] = m; } liked[m] += d * d; }
        break;
      }
    }
    // A mate is so many moves from here and not from there, and what stands on repeating is not looked up: neither is remembered.
    if (Math.abs(best) < MATE - DEEP * 2 && best !== 0 && Math.abs(best) !== 400) {
      known.a[at1] = board.a; known.b[at1] = board.b; known.move[at1] = bestMove; known.score[at1] = best; known.depth[at1] = d;
      known.kind[at1] = best >= beta ? LEAST : best > alpha ? EXACT : MOST;
    }
    return best;
  }

  function* choose(): Generator<void, Thought> {
    // What would end the game at once is known, and not looked into. A small leaning of the game's own, larger at the beginning, keeps two games from being the same one.
    const wide = game.moves.length < 10 ? 71 : 13;
    const roots = legal(board).map((m) => {
      const p: Played = { ...game, board: { ...board, at: at.slice() }, moves: [...game.moves], stood: [...game.stood], took: [] };
      play(p, m);
      const end = endOf(p);
      return { m, lean: (hash(`${at0}/${m}`) % wide) - (wide >> 1), sure: end ? end.won * me * MATE : null, v: 0 };
    });
    const last = (): Thought => ({ move: roots[0].m, score: roots[0].v, nodes: told.nodes, missed });
    const won = roots.find((r) => r.sure === MATE);
    if (won) return { move: won.m, score: MATE, nodes: told.nodes, missed: false };
    for (const r of roots) { const was = score, took = doMove(r.m); r.v = r.sure ?? score + r.lean; undo(r.m, took, was); }
    roots.sort((x, y) => y.v - x.v || x.m - y.m);
    for (let d = 1; d <= deepest; d++) {
      let best = -Infinity;
      const done: typeof roots = [];
      for (const r of roots) {
        let v = r.sure;
        if (v === null) {
          const was = score, took = doMove(r.m);
          v = -(yield* search(d - 1, -MATE, best === -Infinity ? MATE : r.lean - best, 1)) + r.lean;
          undo(r.m, took, was);
          if (out) break;
        }
        done.push({ ...r, v });
        if (v > best) best = v;
      }
      // The best of the round before was looked at first, so a round that was broken off has at least that and whatever beats it.
      if (done.length) {
        const top = done.reduce((x, y) => (y.v > x.v ? y : x));
        const rest = out ? roots.filter((r) => r.m !== top.m) : done.filter((r) => r !== top).sort((x, y) => y.v - x.v || x.m - y.m);
        roots.splice(0, roots.length, top, ...rest);
      }
      if (out || matedSoon(roots[0].v)) break;
    }
    return last();
  }

  const run = choose();
  let end: Thought | null = null;
  function step(budget: number): Thought | null {
    if (end) return end;
    pauseAt = told.nodes + Math.max(1, budget);
    const r = run.next();
    if (r.done) end = r.value;
    return end;
  }
  return told;
}
/** All of it at once, for the tests. */
export function decideNow(game: Played, mind: Mind, seed: string): Thought {
  const t = think(game, mind, seed);
  for (;;) { const r = t.step(1e9); if (r) return r; }
}
