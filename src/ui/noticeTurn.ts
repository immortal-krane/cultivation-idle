import type { Game } from '../engine/game';

// Coming back brought several things at once (the owner's list, 2026-12-22): the report of the absence,
// the day's fortune, the question about statistics, a shortcut worth knowing. Each now waits its turn, in
// that order, so there is one thing to answer at a time. Nothing is lost: what waits comes next.

/** What may ask for the player's attention on arrival, first to last. */
const TURNS = ['away', 'fortune', 'shortcut', 'statistics'] as const;
export type Notice = (typeof TURNS)[number];

/** What a returning player still has in front of them. */
export function noticesUp(game: Pick<Game, 'state' | 'offlineSummary'>): Set<Notice> {
  const up = new Set<Notice>();
  // A quiet absence is one slim line, and may stay there all day: only a full report holds the rest back.
  if (game.offlineSummary && !game.offlineSummary.quiet) up.add('away');
  if (game.state.tutorial.opened && !game.state.daily.drawn) up.add('fortune');
  return up;
}

/** Whether it is this notice's turn: nothing before it is still up. `here` is which of them this page draws. */
export function isTurnOf(notice: Notice, up: ReadonlySet<Notice>, here: readonly Notice[] = TURNS): boolean {
  return !TURNS.slice(0, TURNS.indexOf(notice)).some((n) => up.has(n) && here.includes(n));
}
