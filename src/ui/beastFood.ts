// What a beast can be fed, shared by the website's beast cards (ui/pages/M6Panels.tsx) and the Steam page (steam/doorBeast.ts).
import { CORE_PURITY, LIKED_DISH } from '../data/beasts';
import { LINE_CORE_PURITY, lineCoreSpecies } from '../data/lineCores';
import type { BeastInstance, GameState } from '../engine/state';
import { beastLevel, beastLevelCap, feedEachWith, feedGrowth, feedValue } from '../engine/systems/beasts';

/** The blood purity one of this food gives this beast: a core of its own line most, another line's none (systems/beasts.ts feedBeast). */
export function purityPerFeed(food: string, species: string): number {
  const line = lineCoreSpecies(food);
  return line ? (line === species ? LINE_CORE_PURITY : 0) : (CORE_PURITY[food] ?? 0);
}

/** The food they hold for this beast, its favourite first, then by what each gives it; at its limit, what raises its purity before all. */
export function foodsFor(s: GameState, beast: BeastInstance) {
  const capped = beastLevel(s, beast) >= beastLevelCap(s);
  const liked = LIKED_DISH[beast.species];
  const growth = feedGrowth(s);
  const purity = (id: string) => purityPerFeed(id, beast.species);
  const each = (id: string) => feedEachWith(growth, id, beast.species);
  const foods = Object.keys(s.bank)
    .filter((id) => s.bank[id] > 0 && feedValue(id) > 0)
    .sort((a, b) => (capped ? Number(purity(b) > 0) - Number(purity(a) > 0) : 0) || Number(b === liked) - Number(a === liked) || each(b) - each(a));
  return { capped, liked, foods, each, purity };
}
