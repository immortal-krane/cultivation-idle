import { an } from '../numText';
import { takeWoodLaw } from './daoLaws';
import { WOOD_LAW_MULT } from '../../data/daoLaws';
import { onHarvested } from './namedRoots';
import { noteReplanted, replantsNow, tendedByHand } from './imprintLife';
import { gatherToolBonus } from './enchanting';
import { bestFertiliser, feedTree, fertiliserOn, fertiliserYield, gardenTopYield, tickGarden, treeRareMult, treeSeedBack } from './garden';
import { FERTILISER_BY_ID } from '../../data/garden';
import { fieldsHalted, weatherFarmingMult } from './weather';
import { CROP_BY_ID, CROPS, FERTILIZER, PLOT_LEVELS, type CropDef } from '../../data/farming';
import { abilityValue, atUnity, fusedIs, waitSpeed } from './daoAbilities';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { chance, randInt } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { levelFromXp } from '../xp';
import { feedDaos } from './dao';
import { addItem, itemCount, removeItem } from './inventory';
import { effectiveLuck, luckChanceMult } from './luck';
import { masteredXpToInsight, skillCap, skillLevel } from './skills';
import { skillCatchUp } from './memory';
import { rootCheck, rootGrowthMult, rootHarvest, rootSown } from './races';
import { carries, noteHarvest } from './carryRecords';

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
  // The spirit hoe (roadmap stage 58): its speed is how fast the fields grow.
  return (1 + g.mods().farmingSpeedPct / 100) * (1 + gatherToolBonus(g.state, 'farming').speedPct / 100) * waitSpeed(g.state) * weatherFarmingMult(g.state);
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
  rootSown(s, index);
  if (!silent) tendedByHand(s, index);
  return true;
}

/** Works a fertiliser into a growing field: Pill Dregs, or one of the garden's own (roadmap stage 58, data/garden.ts). */
export function fertilize(g: GameContext, index: number, itemId: string = FERTILIZER): boolean {
  const s = g.state;
  const plot = s.farming.plots[index];
  if (!plot?.crop || plot.fertilized || !FERTILISER_BY_ID[itemId] || !removeItem(s, itemId, 1)) return false;
  plot.fertilized = true;
  plot.fertilizer = itemId;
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

  // The spirit hoe's haul is how much more the field bears.
  // The fertiliser on it, as it suits the crop, and the Herb Garden's top levels (roadmap stage 58, systems/garden.ts).
  const fert = fertiliserOn(plot);
  const grown = (1 + fertiliserYield(fert, crop)) * (1 + (g.mods().farmingYieldPct + gatherToolBonus(s, 'farming').yieldPct) / 100 + gardenTopYield(s));
  // A Verdant Spirit's field grown wholly rooted beside it bears half again (roadmap stage 63).
  // The Law of Wood (systems/daoLaws.ts): a deed of it ready makes this harvest bear twice over.
  const law = takeWoodLaw(s) ? WOOD_LAW_MULT : 1;
  const qty = Math.round(randInt(s.rng, crop.yield[0], crop.yield[1]) * grown * rootHarvest(s, index) * law);
  if (law > 1) g.log(`🌳 The Law of Wood ripens your ${crop.name}: ${qty} brought in.`, 'success');
  addItem(s, crop.harvest, qty);
  // The Worldroot's rare propagation (systems/garden.ts): rare finds twice as often, and a seed back.
  if (crop.bonus && chance(s.rng, crop.bonus.chance * (fert?.rareMult ?? 1) * treeRareMult(s) * luckChanceMult(effectiveLuck(s, g.mods())))) {
    addItem(s, crop.bonus.itemId, 1);
    g.log(`Your ${crop.name} harvest hides ${an(ITEMS[crop.bonus.itemId].name)}!`, 'loot');
  }
  const seedBack = treeSeedBack(s);
  if (seedBack > 0 && chance(s.rng, seedBack)) addItem(s, crop.seed, 1);

  const skill = s.skills.farming;
  const cap = skillCap(s, 'farming');
  const before = levelFromXp(skill.xp, cap);
  const xp = crop.xp * (1 + g.mods().skillXpPct / 100);
  // At 120, the highest level there is, the XP becomes insight (systems/skills.ts).
  if (!masteredXpToInsight(g, 'farming', xp)) skill.xp += xp * (before < cap ? skillCatchUp(s, 'farming') : 1);
  const after = levelFromXp(skill.xp, cap);
  if (after > before) g.log(`Spirit Farming reached level ${after}.`, 'success');
  addStat(s, 'skillActions');
  addStat(s, 'harvests');
  noteHarvest(s, crop.id);
  feedTree(g, crop);
  // A field a Thunderwood Root charged gives its bark (systems/namedRoots.ts).
  onHarvested(g, plot);
  // Spirit Farming feeds the Dao of Wood and the Dao of Life (data/daos.ts: Life is fed by "Farming"), shared like any profession's.
  feedDaos(g, ['wood', 'life'], crop.growthMin * 0.5);
  // Monsoon (Dao of Rain at Unity): what comes in waters the rest, a tenth of the time it took itself, and never
  // more than a tenth of theirs: five-minute rice brought sixteen-hour ginseng in by the hour. It used to
  // harvest crops by themselves, which the farm's own auto-harvest already did (Aaru).
  if (atUnity(s, 'rain')) {
    s.farming.plots.forEach((other, i) => {
      const c = other.crop ? CROP_BY_ID[other.crop] : undefined;
      if (i !== index && c) other.growthSec = Math.min(growthTarget(c), other.growthSec + Math.min(growthTarget(c), growthTarget(crop)) * MONSOON_SHARE);
    });
  }

  s.farming.plots[index] = { crop: null, growthSec: 0, fertilized: false };
  // Regrowth: it comes back by itself, with no seed.
  const regrowth = abilityValue(s, 'wood') + (fusedIs(s, 'myriadGrowth') ? 25 : 0);
  if (regrowth && chance(s.rng, regrowth / 100)) {
    // Forest Memory: it remembers being half grown.
    s.farming.plots[index] = { crop: crop.id, growthSec: atUnity(s, 'wood') ? growthTarget(crop) / 2 : 0, fertilized: false };
    if (s.farming.plots[index].growthSec === 0) rootSown(s, index);
    // Auto-replant fertilises a regrown field as it does a sown one: it returned before it did
    // (TvStatic, 2026-12-01: Forge Ash missing on the fields Regrowth brought back).
    if (s.farming.auto) fertiliseBest(g, index, crop);
    return true;
  }
  // Patient Fields (Imprint Tree): sown again from your own seed while you cultivate, once a field.
  const patient = !s.farming.auto && replantsNow(s, index);
  if ((s.farming.auto || patient) && itemCount(s, crop.seed) > 0 && plant(g, index, crop.id, true)) {
    if (patient) noteReplanted(s, index);
    fertiliseBest(g, index, crop);
  } else if (s.farming.auto) {
    // Left empty for want of seed: the field remembers what it grew, so it can say why it stopped.
    s.farming.plots[index].last = crop.id;
  }
  return true;
}

/** The fertiliser that suits this crop best, of those you hold, worked into the field (auto-replant). */
function fertiliseBest(g: GameContext, index: number, crop: CropDef): void {
  const best = bestFertiliser(g.state, crop);
  if (best) fertilize(g, index, best);
}

/**
 * Plant every empty field with one crop, as far as the seeds go (roadmap stage 52: several plots set
 * up together). With auto-replant on, each takes the fertiliser that suits it, as a replanted field does. Returns how many were planted.
 */
export function plantEmpty(g: GameContext, cropId: string): number {
  const s = g.state;
  let n = 0;
  for (let i = 0; i < plotCount(s); i++) {
    if (s.farming.plots[i].crop) continue;
    if (!plant(g, i, cropId, true)) break;
    if (s.farming.auto && CROP_BY_ID[cropId]) fertiliseBest(g, i, CROP_BY_ID[cropId]);
    n++;
  }
  return n;
}

export function tickFarming(g: GameContext, dt: number): void {
  const s = g.state;
  const count = plotCount(s);
  const rate = growthRate(g);
  // The Seed Vault (Imprint Tree): the crop a life before registered, a field's worth each, once you can grow it.
  const seed = s.legacy.carry?.active.seed;
  if (count > 0 && seed && !seed.given && carries(s, 'lastGoodSeed')) {
    const crop = CROPS.find((c) => c.seed === seed.itemId);
    if (crop && cropUnlocked(s, crop).ok) {
      seed.given = true;
      addItem(s, seed.itemId, count);
      g.log(`🌱 From the vault of a life before: ${count} ${ITEMS[seed.itemId].name}, one for each of your fields.`, 'loot');
    }
  }
  tickGarden(g);
  rootCheck(g);
  for (let i = 0; i < count; i++) {
    const plot = s.farming.plots[i];
    const crop = plot.crop ? CROP_BY_ID[plot.crop] : undefined;
    if (!crop) continue;
    // Forge Ash quickens its own field (roadmap stage 58).
    // A Verdant Spirit rooted beside it while cultivating (roadmap stage 63).
    const quick = (1 + (fertiliserOn(plot)?.speedPct ?? 0) / 100) * rootGrowthMult(s, i);
    plot.growthSec = Math.min(growthTarget(crop), plot.growthSec + dt * rate * quick);
    if ((s.farming.auto || replantsNow(s, i)) && plot.growthSec >= growthTarget(crop)) harvest(g, i);
  }
}
