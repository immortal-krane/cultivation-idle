/**
 * How much of itself the interface shows.
 *
 * A cultivation idle game accumulates numbers the way it accumulates qi. A single recipe card was
 * carrying a level, an interval, an xp figure, a bonus chance, a quality forecast, a comprehension
 * bar and an ingredient list, and every one of those was true and useful to somebody. The trouble
 * is that they were all true and useful to somebody at the same time, on every card, on every one
 * of thirty-five pages, to a player who had been here for ninety seconds.
 *
 * So the player says how much they want. Nothing is deleted and nothing is unreachable — the
 * setting changes what is on screen, never what is in the game, and moving it up reveals
 * everything again. It is a device setting rather than part of the save, because it is a fact
 * about the person reading rather than about the cultivator.
 *
 * The rule for deciding which level something belongs to:
 *
 * - **Simple** — what the thing is, what it does in plain words, and the control that does it.
 *   Bars you act on. Nothing you would need a second number to interpret.
 * - **Standard** — and the figures you would compare two options with: rates, times, chances,
 *   costs, secondary meters.
 * - **Full** — and every breakdown behind those figures: where a rate comes from, what each
 *   modifier contributes, the part-by-part arithmetic.
 *
 * In markup this is two classes, `detail-2` and `detail-3`, meaning "from Standard up" and "Full
 * only". See the rules in src/index.css and the `Detail` component in src/ui/components.tsx.
 *
 * Three things are never tagged, whatever they look like:
 *
 * - **A resource you are about to spend, beside the thing you would spend it on.** Dao Imprints on
 *   the Legacy page, where the perks are. The auction's purse is an exception because the top bar
 *   carries your spirit stones on every screen at every level; nothing else is duplicated that way.
 * - **Anything on a deadline.** A Gu's feeding bill: it says which creature is starving and whether
 *   you hold what it eats, and a starving Gu has three days.
 * - **The result of something you just did.** A tournament report whose reward is hidden is not a
 *   report.
 *
 * And a structural rule the tests enforce rather than trust: if a panel's or card's only content
 * carries a level, the level belongs on the box, or the interface grows headings over empty
 * boxes. See `hollowBoxes` in e2e/detail.spec.ts.
 */

export type DetailLevel = 1 | 2 | 3;

export interface DetailOption {
  level: DetailLevel;
  /** The value that goes on `data-detail`, and the word the UI uses for it. */
  id: 'simple' | 'standard' | 'full';
  name: string;
  /** One line, in the same plain voice the Simple level is written in. */
  blurb: string;
  /** Who it is for, said without condescension in either direction. */
  who: string;
}

export const DETAIL_OPTIONS: DetailOption[] = [
  {
    level: 1,
    id: 'simple',
    name: 'Simple',
    blurb: 'Names, plain descriptions, and the buttons. Short sentences and very few numbers.',
    who: 'If you want to play without studying anything.',
  },
  {
    level: 2,
    id: 'standard',
    name: 'Standard',
    blurb: 'The above, plus the figures you would use to choose between two things: rates, times, costs and chances.',
    who: 'A good middle. Start here if you are not sure.',
  },
  {
    level: 3,
    id: 'full',
    name: 'Everything',
    blurb: 'Every number the game has, including the breakdowns behind each one.',
    who: 'If you want to see the machinery and optimise against it.',
  },
];

export const DETAIL_BY_LEVEL: Record<DetailLevel, DetailOption> = Object.fromEntries(
  DETAIL_OPTIONS.map((o) => [o.level, o]),
) as Record<DetailLevel, DetailOption>;

/** The attribute value the stylesheet keys off. */
export function detailId(level: DetailLevel): DetailOption['id'] {
  return (DETAIL_BY_LEVEL[level] ?? DETAIL_BY_LEVEL[2]).id;
}
