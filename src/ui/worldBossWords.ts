import { LAST_STAND_BELOW, LAST_STAND_SPEED, SHELL_EVERY_SEC, SHELL_SEC, SHELL_TAKES, TIDE_DRAIN_PCT, TIDE_EVERY_SEC, TIDE_MAX_STACKS } from '../data/bossHabits';
import { ITEMS } from '../data/items';
import type { WorldBossDef } from '../data/worldBosses';

// The world boss in words, for the website's page (ui/pages/WorldEventsPage.tsx) and the Steam world's (steam/doorBoss.ts).

/**
 * A world boss's habit, as it plays out in a quick assault (systems/quickFight.ts): the full fight's
 * answers (a stun, an art, a pill on auto-heal) have no place in a minute's assault, so its own are said.
 */
export const ASSAULT_HABIT: Record<NonNullable<WorldBossDef['habit']>, { what: string; answer: string }> = {
  venomTide: {
    what: `Every ${TIDE_EVERY_SEC} seconds its venom rises in you, up to ${TIDE_MAX_STACKS} times, each draining ${TIDE_DRAIN_PCT}% of your vitality a second.`,
    answer: 'A deep well of vitality, and a fast first minute: the tide only grows.',
  },
  stoneShell: {
    what: `For the last ${SHELL_SEC} of every ${SHELL_EVERY_SEC} seconds it hardens: physical blows do ${Math.round(SHELL_TAKES.physical * 100)}% of their damage, qi blows ${Math.round(SHELL_TAKES.qi * 100)}%, soul blows ${Math.round(SHELL_TAKES.soul * 100)}%.`,
    answer: 'Qi or soul blows, which it stops less.',
  },
  lastStand: {
    what: `Below ${Math.round(LAST_STAND_BELOW * 100)}% of its vitality it strikes ${LAST_STAND_SPEED} times as fast.`,
    answer: 'A sturdy guard and vitality to spare for its last third.',
  },
};

/** A world boss's spoil table in words: each item once, with how many a draw gives. */
export function spoilNames(table: { itemId: string; min: number; max: number }[]): string {
  const seen = new Map<string, { min: number; max: number }>();
  for (const x of table) if (!seen.has(x.itemId)) seen.set(x.itemId, x);
  return [...seen].map(([id, x]) => `${ITEMS[id]?.name ?? id}${x.max > 1 ? ` (${x.min === x.max ? x.min : `${x.min}–${x.max}`})` : ''}`).join(', ');
}
