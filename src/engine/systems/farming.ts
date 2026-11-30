import { fieldsHalted, weatherFarmingMult } from './weather';
import { CROP_BY_ID, FERTILIZER, FERTILIZER_YIELD_BONUS, PLOT_LEVELS, type CropDef } from '../../data/farming';
import { abilityValue, atUnity, fusedIs, waitSpeed } from './daoAbilities';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { chance, randInt } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { levelFromXp } from '../xp';
import { feedDaos } from './dao';
import { addItem, itemCount, removeItem } from './inventory';
import { effectiveLuck, luckChanceMult } from './luck';
import { skillCap, skillLevel } from './skills';
import { skillCatchUp } from './memory';

// Spirit Farming. See docs/SPEC.md (M2) §6.

export function plotCount(state: GameState): number {
  const level = skillLevel(state, 'farming');
  return PLOT_LEVELS.filter((l) => level >= l).length;
}

export function cropUnlocked(state: GameState, crop: CropDef): { ok: boolean; reason?: string } {
  if (crop.realmReq !== undefined && state.player.realm < crop.realmReq) return { ok: false, reason: `Requires ${realmTitle(crop.realmReq)}` };
  if (skillLevel(state, 'farming') < crop.level) return { ok: false, reason: `Requires Farming ${crop.level}` };
  return { ok: true };
}

export function growthTarget(crop: CropDef): number {
  return crop.growthMin * 60;
}

export function growthRate(g: GameContext): number {
  // Winter stops fields with no Herb Garden to shelter them, and rain quickens them (roadmap stage 57).
  if (fieldsHalted(g.state)) return 0;
  return (1 + g.mods().farmingSpeedPct / 100) * waitSpeed(g.state) * weatherFarmingMult(g.state);
}

export function isPlotReady(state: GameState, index: number): boolean {
  const plot = state.farming.plots[index];
  const crop = plot?.crop ? CROP_BY_ID[plot.crop] : undefined;
  return !!crop && plot.growthSec >= growthTarget(crop);
}

export function plant(g: GameContext, index: number, cropId: string, silent = false): boolean {
  const s = g.state;
  const plot = s.farming.plots[index];
  const crop = CROP_BY_ID[cropId];
  if (!plot || !crop || index >= plotCount(s) || plot.crop) return false;
  const unlocked = cropUnlocked(s, crop);
  if (!unlocked.ok) {
    if (!silent) g.log(`Cannot plant ${crop.name}: ${unlocked.reason}.`, 'warning');
    return false;
  }
  if (!removeItem(s, crop.seed, 1)) {
    if (!silent) g.log(`You have no ${ITEMS[crop.seed].name} to plant.`, 'warning');
    return false;
  }
  s.farming.plots[index] = { crop: cropId, growthSec: 0, fertilized: false };
  return true;
}

export function fertilize(g: GameContext, index: number): boolean {
  const s = g.state;
  const plot = s.farming.plots[index];
  if (!plot?.crop || plot.fertilized || !removeItem(s, FERTILIZER, 1)) return false;
  plot.fertilized = true;
  return true;
}

export function clearPlot(g: GameContext, index: number): void {
  const plot = g.state.farming.plots[index];
  if (plot) g.state.farming.plots[index] = { crop: null, growthSec: 0, fertilized: false };
}

/** How far nearer ready each other crop comes when one is brought in, at the Dao of Rain's Unity. */
export const MONSOON_SHARE = 0.1;

export function harvest(g: GameContext, index: number): boolean {
  const s = g.state;
  const plot = s.farming.plots[index];
  const crop = plot?.crop ? CROP_BY_ID[plot.crop] : undefined;
  if (!plot || !crop || !isPlotReady(s, index)) return false;

  const grown = (plot.fertilized ? 1 + FERTILIZER_YIELD_BONUS : 1) * (1 + g.mods().farmingYieldPct / 100);
  const qty = Math.round(randInt(s.rng, crop.yield[0], crop.yield[1]) * grown);
  addItem(s, crop.harvest, qty);
  if (crop.bonus && chance(s.rng, crop.bonus.chance * luckChanceMult(effectiveLuck(s, g.mods())))) {
    addItem(s, crop.bonus.itemId, 1);
    g.log(`Your ${crop.name} harvest hides a ${ITEMS[crop.bonus.itemId].name}!`, 'loot');
  }

  const skill = s.skills.farming;
  const cap = skillCap(s);
  const before = levelFromXp(skill.xp, cap);
  skill.xp += crop.xp * (1 + g.mods().skillXpPct / 100) * (before < cap ? skillCatchUp(s, 'farming') : 1);
  const after = levelFromXp(skill.xp, cap);
  if (after > before) g.log(`Spirit Farming reached level ${after}.`, 'success');
  addStat(s, 'skillActions');
  addStat(s, 'harvests');
  // Spirit Farming feeds the Dao of Wood and the Dao of Life (data/daos.ts: Life is fed by "Farming"), shared like any profession's.
  feedDaos(g, ['wood', 'life'], crop.growthMin * 0.5);
  // Monsoon (Dao of Rain at Unity): what comes in waters the rest, each a tenth nearer ready. It used to
  // harvest crops by themselves, which the farm's own auto-harvest already did (Aaru).
  if (atUnity(s, 'rain')) {
    s.farming.plots.forEach((other, i) => {
      const c = other.crop ? CROP_BY_ID[other.crop] : undefined;
      if (i !== index && c) other.growthSec = Math.min(growthTarget(c), other.growthSec + growthTarget(c) * MONSOON_SHARE);
    });
  }

  s.farming.plots[index] = { crop: null, growthSec: 0, fertilized: false };
  // Regrowth: it comes back by itself, with no seed.
  const regrowth = abilityValue(s, 'wood') + (fusedIs(s, 'myriadGrowth') ? 25 : 0);
  if (regrowth && chance(s.rng, regrowth / 100)) {
    // Forest Memory: it remembers being half grown.
    s.farming.plots[index] = { crop: crop.id, growthSec: atUnity(s, 'wood') ? growthTarget(crop) / 2 : 0, fertilized: false };
    return true;
  }
  if (s.farming.auto && itemCount(s, crop.seed) > 0 && plant(g, index, crop.id, true)) {
    if (itemCount(s, FERTILIZER) > 0) fertilize(g, index);
  } else if (s.farming.auto) {
    // Left empty for want of seed: the field remembers what it grew, so it can say why it stopped.
    s.farming.plots[index].last = crop.id;
  }
  return true;
}

/**
 * Plant every empty field with one crop, as far as the seeds go (roadmap stage 52: several plots set
 * up together). Pill Dregs go on each while they last, as auto-replant does. Returns how many were planted.
 */
export function plantEmpty(g: GameContext, cropId: string): number {
  const s = g.state;
  let n = 0;
  for (let i = 0; i < plotCount(s); i++) {
    if (s.farming.plots[i].crop) continue;
    if (!plant(g, i, cropId, true)) break;
    if (s.farming.auto && itemCount(s, FERTILIZER) > 0) fertilize(g, i);
    n++;
  }
  return n;
}

export function tickFarming(g: GameContext, dt: number): void {
  const s = g.state;
  const count = plotCount(s);
  const rate = growthRate(g);
  for (let i = 0; i < count; i++) {
    const plot = s.farming.plots[i];
    const crop = plot.crop ? CROP_BY_ID[plot.crop] : undefined;
    if (!crop) continue;
    plot.growthSec = Math.min(growthTarget(crop), plot.growthSec + dt * rate);
    if (s.farming.auto && plot.growthSec >= growthTarget(crop)) harvest(g, i);
  }
}
