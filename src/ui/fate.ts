import { ELEMENT_INFO, ROOT_WORDS } from '../data/roots';
import { rootMultiplier } from '../engine/systems/character';
import { HEAVEN_RANK, RANKED_BY_ID } from '../data/physiqueRanks';
import type { SpiritRoot } from '../engine/state';

/**
 * Heaven's Gift read in words (roadmap stage 55). New players rolled their fate again and again
 * before they felt ready, because the screen gave them purity bars and multipliers to weigh and no
 * plain word on what the start meant. These give the wanderer's one line on the root and one
 * sentence on the whole start; the numbers stay behind Inspect fate.
 */

export interface FateLike {
  root: SpiritRoot;
  physique: string;
  luck: number;
}

/** What the wanderer says of this root: what it gives, and what will take longer. */
export function wandererWords(root: SpiritRoot): string {
  const first = root.elements[0]?.element;
  return ROOT_WORDS[root.grade].replace('{element}', first ? ELEMENT_INFO[first].name : 'One element');
}

/**
 * The pace the root really gives, in a word or two: by the cultivation number the page shows beside
 * it (rootMultiplier: a single root 0.5 to 1.5 by purity, five roots under 0.7), not by its grade's
 * name, so a weak Heavenly Root is not called swift.
 */
function paceWords(root: SpiritRoot): string {
  const mult = rootMultiplier(root);
  if (mult >= 1.2) return 'A swift start';
  if (mult >= 0.8) return 'A good start';
  if (mult >= 0.5) return 'An even start';
  return 'A slow start';
}

function bodyWords(physique: string): string {
  const def = RANKED_BY_ID[physique];
  // Rank 1 is the Mortal rank, the ordinary body every cultivator can raise.
  if (!def || (def.rank <= 1 && !def.price)) return 'an ordinary body';
  if (def.price) return 'a body that comes at a price';
  if (def.rank >= HEAVEN_RANK) return 'a body heaven favours';
  return 'a body of note';
}

function luckWords(luck: number): string {
  if (luck >= 70) return 'fortune on your side';
  if (luck >= 40) return 'ordinary fortune';
  // Under 50 is hardened by misfortune (systems/luck.ts), so ill fortune is not only a loss.
  return 'ill fortune, which hardens you';
}

/** One sentence on what this start means: "A slow start, a body heaven favours, and ordinary fortune." */
export function fateSummary(fate: FateLike): string {
  return `${paceWords(fate.root)}, ${bodyWords(fate.physique)}, and ${luckWords(fate.luck)}.`;
}
