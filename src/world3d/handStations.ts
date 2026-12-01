import type { FurnitureKind } from '../data/abodeRooms';
import type { SkillId } from '../data/types';

/**
 * The stations in the cave abode's rooms where a craft is worked by hand (engine/systems/handcraft.ts,
 * HandWork.tsx): which piece is which craft's, how its card speaks of the work, and where you stand
 * to see it through your own eyes.
 */

export type HandSkill = 'alchemy' | 'forging' | 'talismans' | 'cuisine' | 'formations' | 'puppetry' | 'enchanting';

export const STATION_OF: Partial<Record<FurnitureKind, HandSkill>> = {
  cauldron: 'alchemy',
  anvil: 'forging',
  desk: 'talismans',
  stove: 'cuisine',
  arrayDisc: 'formations',
  workbench: 'puppetry',
  // Roadmap stage 58: the glyph stone beside the anvil, where a glyph is cut.
  glyphStone: 'enchanting',
};

/** What is under way at the station, what it says with nothing under way, and working it by hand. */
export const HAND_WORDS: Record<HandSkill, { making: string; idle: string; act: string }> = {
  alchemy: { making: 'Refining', idle: 'Nothing is refining.', act: 'Tend the fire by hand' },
  forging: { making: 'On the anvil', idle: 'Nothing is on the anvil.', act: 'Work the blade by hand' },
  talismans: { making: 'At the desk', idle: 'Nothing is being written.', act: 'Draw it by hand' },
  cuisine: { making: 'On the stove', idle: 'Nothing is cooking.', act: 'Cook it by hand' },
  formations: { making: 'On the array', idle: 'No array is being laid.', act: 'Lay it by hand' },
  puppetry: { making: 'On the bench', idle: 'Nothing is on the bench.', act: 'Fit it by hand' },
  enchanting: { making: 'On the glyph stone', idle: 'No glyph is being cut.', act: 'Cut it by hand' },
};

/**
 * Where your eyes are, working at a station: back from its front and up, looking down at it. An
 * array circle lies flat and wide on the floor, so you stand over it.
 */
export function stationView(kind: FurnitureKind): { back: number; up: number; at: number } {
  return kind === 'arrayDisc' ? { back: 2.6, up: 5.2, at: 0 } : { back: 2.1, up: 2.35, at: 0.55 };
}

export const isHandSkill = (skill: SkillId): skill is HandSkill => skill in HAND_WORDS;
