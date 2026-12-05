import { BASE_ELEMENTS, ELEMENT_INFO, FIVE_LAMPS_LEVEL } from '../../data/roots';
import { MANUALS } from '../../data/manuals';
import { REALMS } from '../../data/realms';
import type { GameContext, GameState } from '../state';
import { manualRequirement } from './cultivation';
import { daoForElement, daoLevel } from './dao';

// The two deeds that put a Harmony manual in reach of a root that can hold it. Both teach the manual
// outright rather than handing over a scroll, so there is nothing to sell and nothing new to save:
// a manual already known is a deed already done.

interface HarmonyDeed {
  manualId: string;
  name: string;
  /** The realm at which the manual is taught. */
  realm: number;
  /** The level each of the manual's elemental Daos must reach; 0 asks for none. */
  lamps: number;
}

export const HARMONY_DEEDS: HarmonyDeed[] = [
  { manualId: 'threeTalentScripture', name: 'Three Talents', realm: 2, lamps: 0 },
  { manualId: 'fiveElementsPrimordialSutra', name: 'Five Lamps', realm: 4, lamps: FIVE_LAMPS_LEVEL },
];

export interface HarmonyProgress {
  manualId: string;
  name: string;
  done: boolean;
  /** What is still to do, as one sentence; empty once done. */
  next: string;
}

/** The Dao of each element the deed's manual asks for, with where it stands. */
function lampsOf(state: GameState, deed: HarmonyDeed) {
  const wanted = MANUALS[deed.manualId].elements ?? [];
  return BASE_ELEMENTS.filter((e) => wanted.includes(e)).map((e) => ({ element: e, level: daoLevel(state, daoForElement(e)!) }));
}

/** The deeds open to this root, with the next step of each. A root missing an element sees none of that deed. */
export function harmonyProgress(state: GameState): HarmonyProgress[] {
  return HARMONY_DEEDS.filter((d) => !manualRequirement(state.player.root, d.manualId)).map((d) => {
    const done = state.player.learnedManuals.includes(d.manualId);
    const steps: string[] = [];
    if (!done) {
      const unlit = d.lamps ? lampsOf(state, d).filter((l) => l.level < d.lamps) : [];
      if (unlit.length) steps.push(`raise the Dao of ${unlit.map((l) => `${ELEMENT_INFO[l.element].name} (${l.level} of ${d.lamps})`).join(', ')}`);
      if (state.player.realm < d.realm) steps.push(`reach ${REALMS[d.realm].name}`);
    }
    const next = steps.join(', and ');
    return { manualId: d.manualId, name: d.name, done, next: next ? `${next[0].toUpperCase()}${next.slice(1)}.` : '' };
  });
}

/** Teaches each Harmony manual whose deed is complete. Safe to call at any time. */
export function checkHarmonyDeeds(g: GameContext): void {
  const s = g.state;
  if (!s.created) return;
  for (const p of harmonyProgress(s)) {
    if (p.done || p.next) continue;
    s.player.learnedManuals.push(p.manualId);
    g.log(`${p.name}: your root holds every element of the ${MANUALS[p.manualId].name}, and the method comes to you. Choose it on the Cultivation page.`, 'realm');
  }
}
