// A bed of earth of their own at a place (data/steamWorks.ts, 7): one of the game's crops from its own seed, for whoever could grow it in
// a field, and many times slower. It grows by the world's clock and waits when it is ripe. Looked after, once a day at the most and
// only some days in all, it bears a little better.
//
// It is the game's own harvest (farming.ts) without what makes a field pay: no fertiliser, garden, regrowth or seed back, and no
// experience. So a seed never brings more here than in a field at its best.
import { CROP_BY_ID, type CropDef } from '../../../data/farming';
import { ITEMS } from '../../../data/items';
import { PLOT_SLOWER, PLOTS_MOST } from '../../../data/steamWorks';
import { chance, randInt } from '../../rng';
import type { GameContext, GameState } from '../../state';
import { RANKED } from '../blessing';
import { gatherToolBonus } from '../enchanting';
import { cropUnlocked, growthTarget } from '../farming';
import { addItem, removeItem, returnToRing } from '../inventory';
import { walkDay } from '../known';
import { cannotPart } from '../knownGive';
import { effectiveLuck, luckChanceMult } from '../luck';
import { isUnlocked } from '../tutorial';
import { isKey, type Plot } from './state';

/** Each day of care adds this share to the harvest, for so many days. All of it is well under what Pill Dregs do for a field. */
export const CARE_YIELD = 0.05, CARE_MOST = 4;

const cropOf = (id: string): CropDef | undefined => (Object.hasOwn(CROP_BY_ID, id) ? CROP_BY_ID[id] : undefined);
const plotAt = (s: GameState, at: string): Plot | undefined => s.kept.world.plots.find((p) => p.at === at);
export const growsFor = (crop: CropDef): number => growthTarget(crop) * PLOT_SLOWER;
export interface PlotView { crop: string; name: string; ready: boolean; /** Seconds of the world's clock until it is ripe. */ nextSec: number; cared: number }
export function plotView(s: GameState, at: string): PlotView | null {
  const p = plotAt(s, at), crop = p && cropOf(p.crop);
  if (!p) return null;
  const left = crop ? Math.max(0, Math.ceil(p.since + growsFor(crop) - s.time.worldSec)) : 0;
  return { crop: p.crop, name: crop?.name ?? 'Something nobody knows', ready: !!crop && !left, nextSec: left, cared: Math.min(CARE_MOST, p.cared) };
}

/** Why this crop cannot be sown in this bed now, or null. `only`: the crops the bed is for, if not all. */
export function sowWhy(s: GameState, at: string, cropId: string, only?: string[]): string | null {
  if (s.legacy.seasonal) return RANKED;
  const crop = cropOf(cropId), { plots } = s.kept.world;
  if (!isKey(at) || !crop || (only && !only.includes(cropId))) return 'That does not grow here.';
  if (!isUnlocked(s, 'skill:farming')) return 'You have not learned Spirit Farming yet.';
  const open = cropUnlocked(s, crop);
  if (!open.ok) return `${open.reason}.`;
  if (plotAt(s, at)) return 'Something is growing here already.';
  if (plots.length >= PLOTS_MOST) return `You have ${PLOTS_MOST} beds already, and that is enough to look after.`;
  return cannotPart(s, [{ itemId: crop.seed, qty: 1 }]);
}
export function sowPlot(g: GameContext, at: string, cropId: string, only?: string[]): boolean {
  const s = g.state;
  if (sowWhy(s, at, cropId, only) || !removeItem(s, CROP_BY_ID[cropId].seed, 1)) return false;
  // The day of sowing is looked after as it is.
  s.kept.world.plots.push({ at, crop: cropId, since: s.time.worldSec, cared: 0, day: walkDay(s) });
  g.invalidate();
  return true;
}

export function careWhy(s: GameState, at: string): string | null {
  if (s.legacy.seasonal) return RANKED;
  const p = plotAt(s, at), v = plotView(s, at);
  if (!p || !v) return 'Nothing is growing here.';
  if (v.ready) return 'It is ripe. There is nothing more to do for it.';
  if (p.cared >= CARE_MOST) return 'It has had all the care it needs. Now it only wants time.';
  return p.day >= walkDay(s) ? 'It has been looked after today.' : null;
}
/** A day's care: water, weeds, a word. */
export function carePlot(g: GameContext, at: string): boolean {
  const s = g.state, p = plotAt(s, at);
  if (!p || careWhy(s, at)) return false;
  p.cared += 1;
  p.day = walkDay(s);
  g.invalidate();
  return true;
}

const clear = (s: GameState, at: string): void => { s.kept.world.plots = s.kept.world.plots.filter((p) => p.at !== at); };
/** Bring in what is ripe: what came of it, and nothing when it is not. `crop` is what whoever asks has seen there. */
export function reapPlot(g: GameContext, at: string, cropId: string): [itemId: string, qty: number][] {
  const s = g.state, v = plotView(s, at), crop = cropOf(cropId);
  if (s.legacy.seasonal || !v?.ready || v.crop !== cropId || !crop) return [];
  // Their own skill and hoe count here as in a field.
  const skill = 1 + (g.mods().farmingYieldPct + gatherToolBonus(s, 'farming').yieldPct) / 100;
  const out: [string, number][] = [[crop.harvest, Math.round(randInt(s.rng, crop.yield[0], crop.yield[1]) * (1 + v.cared * CARE_YIELD) * skill)]];
  if (crop.bonus && chance(s.rng, crop.bonus.chance * luckChanceMult(effectiveLuck(s, g.mods())))) out.push([crop.bonus.itemId, 1]);
  clear(s, at);
  for (const [itemId, qty] of out) addItem(s, itemId, qty);
  g.log(`You bring in ${out.map(([itemId, qty]) => `${qty} ${ITEMS[itemId].name}`).join(' and ')}.`, 'loot');
  g.invalidate();
  return out;
}
/** Dig up what is not ripe yet. The seed is theirs again, and the time is gone. */
export function digPlot(g: GameContext, at: string, cropId: string): boolean {
  const s = g.state, v = plotView(s, at), crop = cropOf(cropId);
  if (s.legacy.seasonal || !v || v.ready || v.crop !== cropId) return false;
  clear(s, at);
  if (crop) returnToRing(s, crop.seed);
  g.invalidate();
  return true;
}
