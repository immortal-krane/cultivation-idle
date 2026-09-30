import { ELEMENT_INFO, GENERATES, OVERCOMES, VARIANT_BASE } from '../../data/roots';
import {
  DEVOURS_PER_RANK,
  DEVOUR_POTENCY_STEP,
  FINDABLE_TREASURES,
  RANKED_TREASURES,
  NASCENT_RECIPE_BY_ELEMENT,
  TREASURE_BY_ID,
  devourWorth,
  lowestEdibleRank,
  treasureSlots,
  type TreasureDef,
} from '../../data/treasures';
import { ITEMS } from '../../data/items';
import { DAY_REAL_SEC } from '../../data/time';
import type { BaseElement, Element, Modifier } from '../../data/types';
import { chance, nextFloat } from '../rng';
import { type GameContext, type GameState, type TreasureInstance } from '../state';
import { playerStats } from '../stats';
import { haveForCost, payCost } from './inventory';
import { hallLevel } from './ownSect';
import { senseTreasureSlots } from './sense';
import { skillLevel } from './skills';

// Heaven and Earth Treasures. See docs/SPEC.md (M9) §1.

export function treasureDef(inst: TreasureInstance): TreasureDef {
  return TREASURE_BY_ID[inst.defId];
}

export function findTreasure(state: GameState, uid: number): TreasureInstance | undefined {
  return state.treasures.owned.find((t) => t.uid === uid);
}

export function slotCount(state: GameState): number {
  // Realm sets the floor; spiritual sense is the part you can choose to grow.
  const fromRealm = treasureSlots(state.player.realm);
  const total = fromRealm + (fromRealm > 0 ? senseTreasureSlots(state) : 0);
  return Math.min(state.treasures.attuned.length, total);
}

export function attunedTreasures(state: GameState): TreasureInstance[] {
  return state.treasures.attuned
    .slice(0, slotCount(state))
    .map((uid) => (uid === null ? undefined : findTreasure(state, uid)))
    .filter((t): t is TreasureInstance => !!t && t.subdued);
}

/** Potency grows with every devour, so a low treasure fed well outgrows a high one left alone. */
export function effectivePotency(inst: TreasureInstance): number {
  const def = treasureDef(inst);
  return def.potency * (1 + inst.devoured * DEVOUR_POTENCY_STEP);
}

/** Modifiers scale with devour progress, not just the base definition. */
export function treasureModifiers(inst: TreasureInstance): Modifier[] {
  const def = treasureDef(inst);
  const scale = effectivePotency(inst) / def.potency;
  return def.modifiers.map((m) => ({ key: m.key, value: Math.round(m.value * scale * 10) / 10 }));
}

/** Every attuned treasure's modifiers, for collectSources. */
export function treasureSources(state: GameState): { label: string; modifiers: Modifier[] }[] {
  return attunedTreasures(state).map((t) => ({
    label: treasureDef(t).name,
    modifiers: treasureModifiers(t),
  }));
}

/** The base element a spirit root element belongs to, so variants count as their parent. */
function baseOf(el: Element): BaseElement {
  return el in VARIANT_BASE ? VARIANT_BASE[el as keyof typeof VARIANT_BASE] : (el as BaseElement);
}

/**
 * Your spirit root's grip on a treasure's element. A matching element is a large bonus, an
 * element yours generates is a smaller one, and an element that overcomes yours fights back.
 */
export function affinityFactor(state: GameState, element: Element): number {
  const roots = (state.player.root?.elements ?? []).map((e) => e.element);
  if (!roots.length) return 1;
  // The treasure's own element, exactly: lightning root to lightning treasure.
  if (roots.includes(element)) return 1.6;

  const target = baseOf(element);
  const bases = roots.map(baseOf);
  if (bases.includes(target)) return 1.35;
  if (bases.some((r) => GENERATES[r] === target)) return 1.15;
  if (bases.some((r) => OVERCOMES[target] === r)) return 0.7;
  return 1;
}

export function affinityLabel(state: GameState, element: Element): string {
  const f = affinityFactor(state, element);
  if (f >= 1.6) return 'Your own element';
  if (f >= 1.35) return 'Kin to your element';
  if (f >= 1.15) return 'Your element feeds it';
  if (f < 1) return 'It overcomes your element';
  return 'No affinity';
}

/** Each treasure already attuned makes the next one harder to hold. */
function burden(state: GameState): number {
  return attunedTreasures(state).reduce((sum, t) => sum + effectivePotency(t) * 0.9, 0);
}

export function subduePower(state: GameState, ctx: GameContext, element: Element): number {
  const stats = playerStats(state, ctx.mods());
  const realmPower = (state.player.realm * 9 + state.player.stage) * 22;
  const raw = realmPower + state.player.daoHeart / 2 + stats.defense.soul / 4;
  return Math.max(1, raw * affinityFactor(state, element) - burden(state));
}

export interface SubdueOdds {
  chance: number;
  power: number;
  difficulty: number;
  /** Null when it can be attempted. */
  blocked: string | null;
}

export function subdueOdds(state: GameState, ctx: GameContext, inst: TreasureInstance): SubdueOdds {
  const def = treasureDef(inst);
  const power = subduePower(state, ctx, def.element);
  const difficulty = def.difficulty;

  let blocked: string | null = null;
  if (inst.subdued) blocked = 'Already subdued.';
  else if (state.player.realm < def.realmReq) blocked = `Needs ${def.realmReq === 5 ? 'Spirit Severing' : 'a higher realm'}.`;

  const chance = difficulty <= 0 ? 1 : Math.min(0.95, Math.max(0.05, power / (power + difficulty)));
  return { chance, power, difficulty, blocked };
}

/** Grant a found treasure. Arrives wild. */
export function grantTreasure(ctx: GameContext, defId: string, now: number): TreasureInstance | null {
  const def = TREASURE_BY_ID[defId];
  if (!def) return null;
  const inst: TreasureInstance = {
    uid: ctx.state.treasures.nextUid++,
    defId,
    // Something made by hand does not need to be broken first.
    subdued: !!def.artificial,
    devourPoints: 0,
    devoured: 0,
    foundAt: now,
  };
  ctx.state.treasures.owned.push(inst);
  ctx.log(`${def.icon} You have found ${def.name}${def.rank ? `, rank ${def.rank} on the Heavenly Ranking` : ''}.`, 'loot');
  ctx.invalidate();
  return inst;
}

/** Pick a findable treasure suited to the player's realm. */
export function rollTreasureFor(state: GameState, roll: () => number): string | null {
  const pool = FINDABLE_TREASURES.filter(
    (t) => t.realmReq <= state.player.realm && !state.treasures.owned.some((o) => o.defId === t.id),
  );
  if (!pool.length) return null;
  // Weight toward the weaker end so the Ranking's upper reaches stay rare.
  const weights = pool.map((t) => t.rank);
  const total = weights.reduce((a, b) => a + b, 0);
  let n = roll() * total;
  for (let i = 0; i < pool.length; i++) {
    n -= weights[i];
    if (n <= 0) return pool[i].id;
  }
  return pool[pool.length - 1].id;
}

export interface SubdueResult {
  success: boolean;
  text: string;
}

export function subdue(ctx: GameContext, uid: number, roll: () => number): SubdueResult | null {
  const s = ctx.state;
  const inst = findTreasure(s, uid);
  if (!inst) return null;
  const def = treasureDef(inst);
  const odds = subdueOdds(s, ctx, inst);
  if (odds.blocked) return { success: false, text: odds.blocked };

  if (roll() < odds.chance) {
    inst.subdued = true;
    ctx.log(`${def.icon} ${def.name} submits. It is yours to command.`, 'realm');
    ctx.invalidate();
    return { success: true, text: `${def.name} is subdued. Attune it to draw on its strength.` };
  }

  // Failure costs blood and calm, but never the treasure itself.
  s.treasures.failures++;
  const stats = playerStats(s, ctx.mods());
  const damage = Math.min(s.player.hp - 1, Math.round(stats.maxHp * Math.min(0.5, def.potency / 160)));
  s.player.hp = Math.max(1, s.player.hp - damage);
  s.circulation.turbulence = Math.min(100, s.circulation.turbulence + Math.round(def.potency / 4));
  ctx.log(`${def.icon} ${def.name} throws you off. You lose ${damage} vitality.`, 'danger');
  ctx.invalidate();
  return {
    success: false,
    text: `It resists. You lose ${damage} vitality and your qi turns over. Try again when you are stronger.`,
  };
}

export function attune(ctx: GameContext, slot: number, uid: number | null): void {
  const s = ctx.state;
  if (slot < 0 || slot >= slotCount(s)) return;
  if (uid !== null) {
    const inst = findTreasure(s, uid);
    if (!inst || !inst.subdued) return;
    // A treasure cannot sit in two slots.
    const existing = s.treasures.attuned.indexOf(uid);
    if (existing >= 0) s.treasures.attuned[existing] = null;
  }
  s.treasures.attuned[slot] = uid;
  ctx.invalidate();
}

export function canDevour(state: GameState, eaterUid: number, foodUid: number): string | null {
  const eater = findTreasure(state, eaterUid);
  const food = findTreasure(state, foodUid);
  if (!eater || !food) return 'Gone.';
  if (eater.uid === food.uid) return 'It cannot eat itself.';
  if (!eater.subdued) return 'Subdue it first.';
  if (!food.subdued) return 'The one being devoured must be subdued first.';
  const eaterDef = treasureDef(eater);
  const foodDef = treasureDef(food);
  if (eaterDef.artificial) return 'A treasure made by hand cannot devour. It can only be devoured.';
  if (eater.defId === RANKED_TREASURES[0].id) return 'It already stands first on the Ranking.';
  // Each place it climbs, it stops recognising what it used to eat.
  if (devourWorth(eaterDef, foodDef) <= 0) {
    const floor = lowestEdibleRank(eaterDef.rank);
    return foodDef.rank > 0
      ? `Rank ${foodDef.rank} is beneath it now. At rank ${eaterDef.rank} it takes nothing worse than rank ${floor}.`
      : `It holds no place on the Ranking, and there is nothing in it worth taking. Rank ${floor} or better.`;
  }
  return null;
}

/** What feeding this one to that one would be worth, so the choice is made with open eyes. */
export function devourValue(state: GameState, eaterUid: number, foodUid: number): number {
  const eater = findTreasure(state, eaterUid);
  const food = findTreasure(state, foodUid);
  if (!eater || !food) return 0;
  return devourWorth(treasureDef(eater), treasureDef(food));
}

export interface DevourResult {
  text: string;
  climbed: boolean;
}

export function devour(ctx: GameContext, eaterUid: number, foodUid: number): DevourResult | null {
  const s = ctx.state;
  if (canDevour(s, eaterUid, foodUid)) return null;
  const eater = findTreasure(s, eaterUid)!;
  const food = findTreasure(s, foodUid)!;
  const eaterDef = treasureDef(eater);
  const foodDef = treasureDef(food);

  const worth = devourWorth(eaterDef, foodDef);
  // Fractions, so a lesser treasure still counts for something. Rounded so they never drift.
  eater.devourPoints = Math.round((eater.devourPoints + worth) * 100) / 100;
  eater.devoured++;

  // The devoured treasure is gone, and must leave any slot it occupied.
  s.treasures.owned = s.treasures.owned.filter((t) => t.uid !== foodUid);
  s.treasures.attuned = s.treasures.attuned.map((u) => (u === foodUid ? null : u));

  let climbed = false;
  if (eater.devourPoints >= DEVOURS_PER_RANK && eaterDef.rank > 1) {
    eater.devourPoints -= DEVOURS_PER_RANK;
    const next = RANKED_TREASURES.find((t) => t.rank === eaterDef.rank - 1);
    if (next) {
      eater.defId = next.id;
      climbed = true;
      ctx.log(`${next.icon} Your treasure climbs to rank ${next.rank}: ${next.name}.`, 'realm');
    }
  }

  ctx.invalidate();
  const after = treasureDef(eater);
  const more = Math.max(1, Math.ceil((DEVOURS_PER_RANK - eater.devourPoints) / worth));
  return {
    climbed,
    text: climbed
      ? after.rank === 1
        ? `${eaterDef.name} devours ${foodDef.name} and becomes ${after.name}. It stands first on the Heavenly Ranking. There is nothing left above it.`
        : `${eaterDef.name} devours ${foodDef.name} and becomes ${after.name}, rank ${after.rank} on the Heavenly Ranking. It will not stoop to rank ${lowestEdibleRank(after.rank) + 1} or worse again.`
      : `${after.name} devours ${foodDef.name}. ${more} more of that calibre and it climbs.`,
  };
}

/**
 * A developed spirit vein occasionally pushes a treasure to the surface. Rolled once per in-game
 * day so it works the same whether the player is watching or away.
 */
export function tickSpiritVein(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.ownSect.founded) return;
  const vein = hallLevel(s, 'spiritVein');
  if (vein <= 0) return;

  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  if (s.treasures.veinDay < 0 || s.treasures.veinDay > today) {
    s.treasures.veinDay = today;
    return;
  }
  const days = Math.min(today - s.treasures.veinDay, 120);
  if (days <= 0) return;
  s.treasures.veinDay = today;

  // Roughly one treasure a season at a full vein, and far rarer at a shallow one.
  const perDay = vein * 0.004;
  for (let i = 0; i < days; i++) {
    if (!chance(s.rng, perDay)) continue;
    const id = rollTreasureFor(s, () => nextFloat(s.rng));
    if (!id) return;
    grantTreasure(ctx, id, s.lastUpdate);
    ctx.log('💠 The spirit vein beneath your sect has pushed something to the surface.', 'loot');
    return;
  }
}

/** Why you cannot refine this Nascent Treasure yet, or null when you can. */
export function refineBlocker(state: GameState, element: Element): string | null {
  const recipe = NASCENT_RECIPE_BY_ELEMENT[element];
  if (!recipe) return 'No such refinement.';
  if (state.treasures.owned.some((t) => t.defId === `nascent_${element}`)) {
    return 'You already hold this one. A second would be no stronger.';
  }
  const alchemy = skillLevel(state, 'alchemy');
  const forging = skillLevel(state, 'forging');
  if (alchemy < recipe.skillLevel || forging < recipe.skillLevel) {
    return `Needs Alchemy and Artifact Forging ${recipe.skillLevel}. You have ${alchemy} and ${forging}.`;
  }
  if (state.spiritStones < recipe.stones) return `Needs ${recipe.stones.toLocaleString()} spirit stones.`;
  for (const i of recipe.inputs) {
    if (haveForCost(state, i.itemId) < i.qty) return `Needs ${i.qty} ${ITEMS[i.itemId]?.name ?? i.itemId}.`;
  }
  return null;
}

/** Refine a Nascent Treasure. It arrives already subdued, because it was never wild. */
export function refineNascent(ctx: GameContext, element: Element): boolean {
  const s = ctx.state;
  if (refineBlocker(s, element)) return false;
  const recipe = NASCENT_RECIPE_BY_ELEMENT[element];
  s.spiritStones -= recipe.stones;
  for (const i of recipe.inputs) payCost(s, i.itemId, i.qty);
  grantTreasure(ctx, `nascent_${element}`, s.lastUpdate);
  return true;
}

/** Flavour used on the Ranking page. */
export function elementName(el: Element): string {
  return ELEMENT_INFO[el].name;
}
