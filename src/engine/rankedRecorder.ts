// Ranked Ascent, the page's half (docs/VERIFIED-RANKING-PLAN.md, step 3): what the player does is
// written down as it happens, so the server can replay it (rankedAscent.ts, replaySegment).
//
// The page drives the game by calling its methods (game.meditate(), game.travelTo('...')). While a
// season character is played, each of those calls made from outside the game is noted with the time
// it was made, by the same clock the game runs on. Calls the game makes to itself are not: the
// server's replay makes those again. A call that cannot be replayed (rankedAscent.ts, commandBlocker),
// or whose arguments are not plain data, is not noted; the server's state then simply differs and
// replaces the page's.

import { Game } from './game';
import { commandBlocker, RANKED_MAX_COMMANDS, type RankedCommand } from './rankedAscent';

/** Methods the page calls only to read something: nothing to replay. */
const READS = new Set(['roleStrength', 'getVersion', 'subscribe']);

export interface Recorder {
  /** The commands up to and including `until`, taken out; later ones stay for the next segment. */
  take(until: number): RankedCommand[];
  /** Commands still waiting, without taking them. */
  waiting(): readonly RankedCommand[];
  /** True once enough are waiting that a segment should go now. */
  full(): boolean;
  /** Give the game its own methods back. */
  stop(): void;
}

/** Plain JSON all the way down: a function or undefined would arrive at the server as null or nothing. */
function plain(args: unknown[]): boolean {
  const ok = (v: unknown, depth: number): boolean => {
    if (depth > 8) return false;
    if (v === null || typeof v === 'string' || typeof v === 'boolean') return true;
    if (typeof v === 'number') return Number.isFinite(v);
    if (Array.isArray(v)) return v.every((x) => ok(x, depth + 1));
    if (typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) return Object.values(v as object).every((x) => ok(x, depth + 1));
    return false;
  };
  return args.every((a) => ok(a, 0));
}

export function recordCommands(game: Game, clock: () => number, floor: () => number = () => -Infinity): Recorder {
  const queue: RankedCommand[] = [];
  const own = game as unknown as Record<string, unknown>;
  const proto = Game.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
  const wrapped: string[] = [];
  let depth = 0;
  // Every method is wrapped, the blocked ones and reads too, so that whatever runs inside one (the
  // tick's guard('queue', run), a craft that logs) counts as the game's own call and is not noted.
  // Only a call from outside every method, made by the page, is the player's.
  for (const op of Object.getOwnPropertyNames(Game.prototype)) {
    if (op === 'constructor' || typeof proto[op] !== 'function') continue;
    if (Object.prototype.hasOwnProperty.call(own, op)) continue;
    const noted = !READS.has(op) && !commandBlocker({ at: 0, op, args: [] });
    const original = proto[op];
    own[op] = function (this: unknown, ...args: unknown[]) {
      if (noted && depth === 0 && plain(args)) {
        const last = queue[queue.length - 1];
        // Never before the last revision or the last note: the server refuses commands out of order.
        const at = Math.max(clock(), floor(), last?.at ?? -Infinity);
        queue.push({ at, op, args: JSON.parse(JSON.stringify(args)) });
      }
      depth++;
      try {
        return original.apply(this, args);
      } finally {
        depth--;
      }
    };
    wrapped.push(op);
  }
  return {
    take(until) {
      let n = 0;
      while (n < queue.length && queue[n].at <= until) n++;
      return queue.splice(0, n);
    },
    waiting: () => queue,
    full: () => queue.length >= RANKED_MAX_COMMANDS / 2,
    stop() {
      for (const op of wrapped) delete own[op];
      wrapped.length = 0;
    },
  };
}
