/**
 * Who recognises you, and under which name, said before a costly social choice (the Foundations
 * audit, 8 Dec 2026): "Lin Tian knows you as Xiao Feng; Azure Valley knows only the Masked Blade."
 * The person and the land are kept apart on purpose: what passes between you and one person stays
 * with them (their feeling for the face they met), while a deed's fame and infamy go to the land,
 * under whichever name you wear. Reads only; no state is changed.
 */
import { COMPANION_BY_ID } from '../../data/companions';
import { FAME_TIERS, INFAMY_TIERS } from '../../data/renown';
import type { GameState, LandRenown } from '../state';
import { masked } from './maskFace';
import { currentRegionId, regionName } from './place';

export interface WhoKnowsYou {
  /** The name you act under now: your own, or the mask's. */
  face: string;
  /** One person, and the face they know you by. Null without a person. */
  person: string | null;
  /** The land you stand in, and what it calls the face you wear. */
  land: string;
}

function landWords(l: LandRenown | undefined): string | null {
  if (!l) return null;
  const words = [FAME_TIERS.findLast((t) => l.fame >= t.from)?.word, INFAMY_TIERS.findLast((t) => l.infamy >= t.from)?.word].filter(Boolean);
  return words.length ? words.join(' and ').toLowerCase() : null;
}

/** Who knows you, and as whom, for a choice involving `personId` (a rival or one of the cast), or the land alone. */
export function whoKnowsYou(state: GameState, personId?: string | null): WhoKnowsYou {
  const own = state.player.name;
  const mask = state.renown?.mask ?? null;
  const inMask = masked(state);
  const face = inMask ? mask!.name : own;
  const regionId = currentRegionId(state);
  const region = regionName(regionId);

  let person: string | null = null;
  const who = personId ? COMPANION_BY_ID[personId]?.name : null;
  if (who) {
    if (inMask && state.companions.partner === personId) {
      person = `${who} knows you as ${own}, mask or no: your Dao companion is never fooled.`;
    } else if (inMask) {
      person = `${who} knows you only as ${mask!.name}. What passes between you now stays with ${mask!.name}, not ${own}.`;
    } else if (mask?.exposed) {
      person = `${who} knows you as ${own}, and knows ${mask.name} was you.`;
    } else if (mask) {
      person = `${who} knows you as ${own}, and does not know you are ${mask.name}.`;
    } else {
      person = `${who} knows you as ${own}. What passes between you stays between you two.`;
    }
  }

  const lands = inMask ? mask!.lands : state.renown?.lands ?? {};
  const words = landWords(lands[regionId]);
  const land = inMask
    ? `In ${region} you are only ${mask!.name}, ${words ? `who is ${words}` : 'a stranger'}. What you do here goes to ${mask!.name}, not ${own}.`
    : words
      ? `In ${region}, ${own} is ${words}. What you do here goes to your own name.`
      : `In ${region}, nobody knows ${own} yet. What you do here goes to your own name.`;

  return { face, person, land };
}
