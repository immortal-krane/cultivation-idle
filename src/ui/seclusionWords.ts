// What the Seclusion page says of a term, shared by the website's page (ui/pages/SeclusionPage.tsx) and the Steam one (steam/doorSit.ts).
import { ALL_DAO_ORDER, DAO_PERCENT_MAX, DAOS, MAX_DAO_LEVEL, daoOpen, type DaoId } from '../data/daos';
import type { SeclusionFocus } from '../data/seclusion';
import type { GameState } from '../engine/state';
import { daoCanLearn } from '../engine/systems/dao';

/**
 * The Daos a term's insight could go to: those that can take insight now (open to you, below Unity,
 * not full at a bottleneck), the ones you have begun first. It listed every Dao below Unity, so one
 * full at its bottleneck could be chosen and took nothing (a review, 2026-11-28).
 */
export function daoChoices(s: GameState): DaoId[] {
  const open = ALL_DAO_ORDER.filter((id) => daoCanLearn(s, id));
  const begun = (id: DaoId) => s.daos[id].level > 0 || s.daos[id].percent > 0;
  return [...open.filter(begun), ...open.filter((id) => !begun(id))];
}

/** The Daos an amount of insight reaches, in words: "the Dao of Fire, the Dao of Water and 3 more, then your own Dao". */
export function landingWhere(landing: { into: DaoId[]; own: boolean }): string {
  const named = landing.into.slice(0, 2).map((id) => `the ${DAOS[id].name}`);
  const more = landing.into.length - named.length;
  const daos = named.join(', ') + (more > 0 ? ` and ${more} more` : '');
  return [daos, landing.own ? 'your own Dao' : ''].filter(Boolean).join(', then ');
}

/** Your Daos that are full at a bottleneck: they take no insight until they break through. */
export function daosWaiting(s: GameState): number {
  return ALL_DAO_ORDER.filter((id) => daoOpen(s.player.realm, id) && s.daos[id].level < MAX_DAO_LEVEL && s.daos[id].percent >= DAO_PERCENT_MAX).length;
}

/** What breaking the seal early costs in Dao Heart, as a clause: the rule is the engine's (earlyExit). */
export function heartCost(loss: number): string {
  return loss > 0 ? `lose ${loss} Dao Heart` : 'lose no Dao Heart, with the Dao of Stone at Unity';
}

/** What a term can be for, as the page offers it. */
export const FOCUS: Record<SeclusionFocus, { name: string; description: string }> = {
  insight: {
    name: 'Seek insight',
    description: 'Contemplate the Dao while your qi circulates. Cultivation runs faster, and the term pays its insight when the door opens.',
  },
  qi: {
    name: 'Cultivate qi',
    description: 'Nothing but the breath and the meridians. Cultivation runs faster still, and there is no insight at the end.',
  },
  soul: {
    name: 'Nurture the soul',
    description: 'The soul is nurtured behind the door at the term’s pace, while your qi circulates at its ordinary rate. From the Nascent Soul on; a soul not yet woken wakes behind the door.',
  },
  heart: {
    name: 'Settle the heart',
    description: 'Neither faster cultivation nor insight: each day behind the door, your Dao Heart settles a little nearer its fullest, slower the nearer it is.',
  },
};
