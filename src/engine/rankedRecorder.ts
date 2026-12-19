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
import { commandBlocker, RANKED_MAX_COMMANDS, SEASON_CLOSED, SEASON_HELD, type RankedCommand } from './rankedAscent';

/** Methods the page calls only to read something: nothing to replay. */
const READS = new Set(['roleStrength', 'getVersion', 'subscribe']);

export interface Recorder {
  /**
   * The commands up to and including `until`, taken out, at most `max` of them (the server refuses a
   * segment with more, and a refused segment is play lost); the rest stay for the next segment.
   */
  take(until: number, max?: number): RankedCommand[];
  /** Commands still waiting, without taking them. */
  waiting(): readonly RankedCommand[];
  /** True once enough are waiting that a segment should go now. */
  full(): boolean;
  /**
   * When the earliest waiting command that rolled dice was made, or null. The page cannot know the
   * server's rolls (its seed is kept back), so such a command goes to the server at once for its
   * verdict instead of waiting minutes and then being undone.
   */
  rolledAt(): number | null;
  /** Whether a waiting note is a gamble the page did not guess at (rankedAscent.ts, SEASON_HELD): never run here. */
  isHeld(cmd: RankedCommand): boolean;
  /** The server has answered what was sent: the gambles in it may be pressed again. */
  answered(): void;
  /** Run `fn` without noting anything it calls: the page replaying what it already noted. */
  quietly<T>(fn: () => T): T;
  /** Whether a waiting note rolled dice. */
  hasRolled(cmd: RankedCommand): boolean;
  /**
   * Notes kept from before the page was closed, put in front of any made since. `rolled` are the places
   * in `cmds` of those that rolled dice; `sent` are notes already on their way, whose gambles wait too.
   */
  restore(cmds: RankedCommand[], rolled: number[], sent: readonly RankedCommand[]): void;
  /** Give the game its own methods back. */
  stop(): void;
}

/**
 * The arguments as they travel: a setting left out (undefined) is left out of an object and off the end
 * of the list, as the method would read it. Skipping such a call instead lost every dungeon entry and
 * Gauntlet of a season, since the pages pass an empty setting (reports, 2026-12-12). One left out in
 * the middle arrives as null, so a method takes null there as left out too.
 */
function asSent(args: unknown[]): unknown[] {
  const strip = (v: unknown, depth: number): unknown => {
    if (depth > 8) return v;
    if (Array.isArray(v)) return v.map((x) => (x === undefined ? null : strip(x, depth + 1)));
    if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype)
      return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, strip(x, depth + 1)]));
    return v;
  };
  let n = args.length;
  while (n > 0 && args[n - 1] === undefined) n--;
  return strip(args.slice(0, n), 0) as unknown[];
}

/** Plain JSON all the way down: a function would arrive at the server as nothing. */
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
  const rolled = new Set<RankedCommand>();
  const held = new Set<RankedCommand>();
  /** Gambles with the server, or on their way: a second press waits for the first one's answer. */
  const asked = new Set<string>();
  let depth = 0;
  const seedOf = (g: unknown) => (g as { state?: { rng?: { seed?: number } } }).state?.rng?.seed;
  // Every method is wrapped, the blocked ones and reads too, so that whatever runs inside one (the
  // tick's guard('queue', run), a craft that logs) counts as the game's own call and is not noted.
  // Only a call from outside every method, made by the page, is the player's.
  for (const op of Object.getOwnPropertyNames(Game.prototype)) {
    if (op === 'constructor' || typeof proto[op] !== 'function') continue;
    if (Object.prototype.hasOwnProperty.call(own, op)) continue;
    const noted = !READS.has(op) && !commandBlocker({ at: 0, op, args: [] });
    const original = proto[op];
    own[op] = function (this: unknown, ...args: unknown[]) {
      // Not part of a season: said, and not done, so nothing is undone later.
      if (depth === 0 && SEASON_CLOSED.has(op)) {
        depth++;
        try {
          (this as Game).log('A ranked season does not take this choice.', 'warning');
          (this as Game).emit();
        } finally {
          depth--;
        }
        return false;
      }
      const hold = depth === 0 ? SEASON_HELD.get(op) : undefined;
      if (hold && asked.has(op)) return hold();
      let cmd: RankedCommand | null = null;
      const sent = noted && depth === 0 ? asSent(args) : null;
      if (sent && plain(sent)) {
        const last = queue[queue.length - 1];
        // Never before the last revision or the last note: the server refuses commands out of order.
        const at = Math.max(clock(), floor(), last?.at ?? -Infinity);
        cmd = { at, op, args: JSON.parse(JSON.stringify(sent)) };
        queue.push(cmd);
      }
      if (cmd && hold) {
        rolled.add(cmd);
        held.add(cmd);
        asked.add(op);
        depth++;
        try {
          (this as Game).log('🎲 The roll is with the server. Its answer comes in a moment.', 'info');
          (this as Game).emit();
        } finally {
          depth--;
        }
        return hold();
      }
      const seed = cmd ? seedOf(this) : undefined;
      depth++;
      try {
        return original.apply(this, args);
      } finally {
        depth--;
        if (cmd && seedOf(this) !== seed) rolled.add(cmd);
      }
    };
    wrapped.push(op);
  }
  return {
    take(until, max = RANKED_MAX_COMMANDS) {
      let n = 0;
      while (n < queue.length && n < max && queue[n].at <= until) n++;
      const taken = queue.splice(0, n);
      for (const c of taken) rolled.delete(c);
      return taken;
    },
    waiting: () => queue,
    full: () => queue.length >= RANKED_MAX_COMMANDS / 2,
    isHeld: (cmd) => held.has(cmd),
    answered() {
      asked.clear();
      for (const c of held) if (queue.includes(c)) asked.add(c.op);
        else held.delete(c);
    },
    rolledAt: () => queue.find((c) => rolled.has(c))?.at ?? null,
    hasRolled: (cmd) => rolled.has(cmd),
    restore(cmds, rolledAt, sent) {
      queue.unshift(...cmds);
      for (const i of rolledAt) if (cmds[i]) rolled.add(cmds[i]);
      for (const c of [...sent, ...cmds]) {
        if (!SEASON_HELD.has(c.op)) continue;
        held.add(c);
        asked.add(c.op);
      }
    },
    quietly(fn) {
      depth++;
      try {
        return fn();
      } finally {
        depth--;
      }
    },
    stop() {
      for (const op of wrapped) delete own[op];
      wrapped.length = 0;
    },
  };
}
