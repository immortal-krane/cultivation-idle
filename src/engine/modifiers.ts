import { an } from './numText';
import { forgedSources } from './systems/imprintCraft';
import { ideaModifierSources } from './systems/daoIdeas';
import { routeModifierSources } from './systems/routes';
import { gardenSources } from './systems/garden';
import { plotCount } from './systems/farming';
import { fetterModifierSources } from './systems/fetters';
import { travellerSources } from './systems/travellers';
import { beyondSources } from './systems/beyond';
import { beyondPathSources } from './systems/beyondPath';
import { immortalSources } from './systems/immortal';
import { PATHS } from '../data/combat';
import { MAJOR_ACUPOINTS, MINOR_BENEFITS } from '../data/cycles';
import type { EquipSlot } from '../data/types';
import { abodeModifierSources } from './systems/abode';
import { furnitureModifierSources } from './systems/furniture';
import { beastModifierSources } from './systems/beasts';
import { divinationModifierSources } from './systems/divination';
import { formationModifierSources } from './systems/formations';
import { legacyModifierSources } from './systems/legacy';
import { trialModifierSources } from './systems/trials';
import { daoTrialModifierSources } from './systems/daoTrials';
import { hallModifierSources } from './systems/sectHall';
import { companionModifierSources } from './systems/companions';
import { friendModifierSources } from './systems/friendship';
import { whollyModifierSources } from './systems/natures';
import { puppetModifierSources } from './systems/puppets';
import { acquiredModifierSources } from './systems/physique';
import { bodyRoadModifierSources } from './systems/bodyRoad';
import { rootModifierSources } from './systems/character';
import { namedRootSources } from './systems/namedRoots';
import { misfortuneSources } from './systems/luck';
import { worldSource } from '../data/story';
import { titleBonus, titleName, wornTitleId } from '../data/titles';
import { gearModifiers, isNatal } from './systems/natal';
import { gearSetSources } from './systems/gearForge';
import { weaponLabel } from './systems/lifeMarks';
import { enchantmentSources } from './systems/enchanting';
import { curseSources } from './systems/curse';
import { clanSources } from './systems/clan';
import { universeSources } from './systems/universe';
import { arcSources } from './systems/arcs';
import { sanctuarySources } from './systems/sanctuaries';
import { raceOf } from '../data/races';
import { sectModifierSource } from './systems/sect';
import { masked } from './systems/maskFace';
import { weatherModifierSource } from './systems/weather';
import { ITEMS } from '../data/items';
import { MANUALS } from '../data/manuals';
import { CORE_GRADES, FOUNDATION_GRADES, REALMS, SOUL_STRENGTHS } from '../data/realms';
import { bodyModifierSource, outgrownModifierSource } from './systems/ascent';
import { ringModifierSource } from './systems/karmaRings';
import type { BonusLayer, Modifier, ModifierKey } from '../data/types';
import type { GameState, ModifierTotals } from './state';
import { daoAbilitySources } from './systems/daoAbilities';
import { daoModifierSources, masteryModifierSources, uniqueDaoModifierSource } from './systems/dao';
import { levelFromXp } from './xp';
import { ownSectModifiers } from './systems/ownSect';
import { guSources } from './systems/gu';
import { pathPotency, weaponMatches } from './systems/weaponStyle';
import { lineageSources } from './systems/lineage';
import { partingLessonSources } from './systems/masterBond';
import { senseModifiers } from './systems/sense';
import { veinModifiers } from './systems/veins';
import { treasureSources } from './systems/treasures';
import { setModifierSources } from './systems/equipSets';
import { supremeModifierSources } from './systems/supreme';
import { soulModifierSources } from './systems/soul';
import { raceSources } from './systems/races';

export interface ModifierSource {
  source: string;
  modifiers: Modifier[];
  /** Set for a bonus that multiplies the pile instead of joining it (LAYERED). */
  layer?: BonusLayer;
}

export const LAYER_NAMES: Record<BonusLayer, string> = {
  pastLives: 'Past lives', killerMoves: 'Killer moves', vow: 'Your vow', wheel: "The wheel's turnings", trials: 'Realm trials',
  bonds: 'Bonds of the heart', gates: 'The last gate', clan: 'Your clan', domain: 'Your domain', universe: 'Your universe', title: 'Your title',
};

/**
 * The bonuses that grow you, where a layer multiplies the pile of everything else. All of them
 * adding into one pile, a late cultivator at +600% got 2% from a killer move that said +15%, and a
 * past life's perks were worth almost nothing (mrityunjay's report). Each layer adds within itself
 * and multiplies the pile: +600% with past lives at +65% is ×7 × 1.65. Chances, flat numbers and
 * every other key still only add: a chance that multiplied would run past certainty.
 */
export const LAYERED = new Set<ModifierKey>([
  'cultivationPct', 'insightPct', 'skillXpPct', 'pathXpPct', 'temperingPct', 'farmingYieldPct',
  'attackPct', 'maxHpPct', 'physiquePct', 'qiShieldPct', 'soulDefensePct', 'maxQiPct', 'qiRegenPct',
]);

export interface Layering {
  /** What the pile alone comes to, for each key a layer touched. */
  pile: Partial<Record<ModifierKey, number>>;
  /** Each layer's own total, by key. */
  layers: Partial<Record<BonusLayer, Partial<Record<ModifierKey, number>>>>;
}

/** How each set of totals was layered, for a breakdown to show (computeTotals). */
const LAYERING = new WeakMap<ModifierTotals, Layering>();

/** The pile and the layers behind one key of these totals: the pile alone if no layer touched it. */
export function layersOf(mods: ModifierTotals, key: ModifierKey): { pile: number; layers: { layer: BonusLayer; name: string; pct: number }[] } {
  const l = LAYERING.get(mods);
  const layers = (Object.keys(l?.layers ?? {}) as BonusLayer[])
    .map((layer) => ({ layer, name: LAYER_NAMES[layer], pct: l!.layers[layer]![key] ?? 0 }))
    .filter((x) => x.pct !== 0);
  return { pile: l?.pile[key] ?? mods[key], layers };
}

/** A pile of +`pile`% times each layer's own: the total as one percentage. */
function multiplied(pile: number, layers: number[]): number {
  return layers.reduce((m, pct) => m * (1 + pct / 100), Math.max(0, 1 + pile / 100)) * 100 - 100;
}

const KEYS: ModifierKey[] = [
  'cultivationPct', 'cultivationMorePct', 'attackMorePct', 'maxHpMorePct', 'foundationPct', 'skillXpPct', 'skillSpeedPct', 'gatherYieldPct', 'preserveChancePct', 'breakthroughChance',
  'maxHpFlat', 'maxHpPct', 'attackFlat', 'attackPct', 'physiqueFlat', 'qiShieldFlat', 'soulDefenseFlat',
  'accuracyFlat', 'evasionFlat', 'critChancePct', 'attackSpeedPct', 'maxQiFlat', 'qiRegenFlat', 'hpRegenFlat',
  'lifestealPct', 'pathXpPct', 'swordIntentGainPct', 'bloodQiGainPct', 'toxicityThreshold', 'lootChancePct',
  'luckFlat', 'tribulationResistPct', 'insightPct', 'stabilityPct', 'heartDemonResist',
  'turbulenceDecayPct', 'toxicityDecayPct', 'acupointChancePct', 'opportunityChancePct', 'purityCapFlat',
  'farmingSpeedPct', 'farmingYieldPct', 'temperingPct', 'soulPacePct', 'craftQualityFlat', 'lifespanFlat', 'lifespanPct', 'skillSpeedMorePct',
  'physiquePct', 'qiShieldPct', 'soulDefensePct', 'accuracyPct', 'evasionPct', 'maxQiPct', 'qiRegenPct', 'hpRegenPct',
];

export const LIGHTNING_REFINEMENT_HP_PCT = 0.5;

export function emptyTotals(): ModifierTotals {
  return Object.fromEntries(KEYS.map((k) => [k, 0])) as ModifierTotals;
}

export function pathLevel(state: GameState, path: keyof GameState['paths']): number {
  return levelFromXp(state.paths[path].xp, REALMS[state.player.realm].skillCap);
}

/** Every bonus in the game, labelled by where it comes from. */
export function collectSources(state: GameState): ModifierSource[] {
  const sources: ModifierSource[] = [];
  const p = state.player;

  // Your master, and the disciples you teach (docs/SPEC.md (M11) §3).
  for (const src of lineageSources(state)) sources.push(src);
  // Forged traits worn together (systems/gearForge.ts).
  sources.push(...gearSetSources(state));
  // Forged Body (Imprint Tree): the bound robe's tempered strength.
  sources.push(...forgedSources(state));
  for (const src of partingLessonSources(state)) sources.push(src);

  // Whatever is living in your aperture (docs/SPEC.md (M15) §2).
  for (const src of guSources(state)) sources.push(src);

  // Spiritual sense hardens the soul and draws opportunity (docs/SPEC.md (M11) §2).
  sources.push({ source: 'Spiritual sense', modifiers: senseModifiers(state) });

  // Heaven and Earth Treasures, and the sect you lead (docs/SPEC.md (M9)).
  for (const t of treasureSources(state)) sources.push({ source: t.label, modifiers: t.modifiers });
  // A mask leaves your abode, your sect and the sect you founded behind (systems/maskFace.ts).
  const away = masked(state);
  const ownSect = away ? [] : ownSectModifiers(state);
  if (ownSect.length) sources.push({ source: state.ownSect.name || 'Your sect', modifiers: ownSect });
  const veins = veinModifiers(state);
  if (veins.length) sources.push({ source: 'Spirit veins you hold', modifiers: veins });

  // The spirit root's gifts: one per element, thinner the more there are (data/roots.ts).
  sources.push(...rootModifierSources(state));
  // An awake named root (systems/namedRoots.ts).
  sources.push(...namedRootSources(state));
  // An unlucky birth cultivates the faster for it (systems/luck.ts).
  sources.push(...misfortuneSources(state));

  // A curse from above (systems/curse.ts): what it takes.
  sources.push(...curseSources(state));
  sources.push(...clanSources(state));
  // Whoever from the story travels with you (roadmap stage 45).
  sources.push(...travellerSources(state));
  sources.push(...universeSources(state));
  // The inner world (roadmap stage 57, Release 4).
  sources.push(...arcSources(state));
  // The spirit tree and a full garden (roadmap stage 58, systems/garden.ts).
  sources.push(...gardenSources(state, plotCount(state)));
  sources.push(...sanctuarySources(state));
  sources.push(...beyondSources(state));
  sources.push(...beyondPathSources(state));
  sources.push(...immortalSources(state));
  const race = raceOf(state);
  if (race.modifiers.length) sources.push({ source: `Born ${race.name === 'Divine' ? 'divine' : an(race.name.toLowerCase())}`, modifiers: race.modifiers });
  // What a found race's state costs now: a Gu Spirit's swarm away (systems/races.ts).
  sources.push(...raceSources(state));

  // The title you wear (data/titles.ts): a little of the deed that earned it.
  const titleId = wornTitleId(state);
  const titleMod = titleId ? titleBonus(titleId) : null;
  // A layer of its own (the progression rework): the one title worn is worth what it says at every
  // realm. In the pile a gold title's +12% came to 1% on a late cultivator's +1,000%.
  if (titleId && titleMod) sources.push({ source: `Title: the ${titleName(titleId, p.gender)}`, modifiers: [titleMod], layer: 'title' });

  // A life born after the story's end (data/story.ts, worldSource).
  const world = worldSource(state.story?.world ?? null);
  if (world) sources.push(world);

  // Your physique, at its rank (data/physiqueRanks.ts). An ordinary body gives nothing.
  const body = bodyModifierSource(state);
  if (body) sources.push(body);
  const outgrown = outgrownModifierSource(state);
  if (outgrown) sources.push(outgrown);
  // Rings of Karma, the one your road lights (systems/karmaRings.ts).
  const rings = ringModifierSource(state);
  if (rings) sources.push(rings);

  const manual = MANUALS[p.manual];
  if (manual && manual.modifiers.length) sources.push({ source: manual.name, modifiers: manual.modifiers });

  if (p.foundationGrade) {
    const grade = FOUNDATION_GRADES.find((g) => g.id === p.foundationGrade);
    if (grade && grade.cultivationPct !== 0) {
      sources.push({ source: grade.name, modifiers: [{ key: 'cultivationPct', value: grade.cultivationPct }] });
    }
  }
  const core = CORE_GRADES.find((g) => g.id === p.coreGrade);
  if (core) sources.push({ source: core.name, modifiers: core.modifiers });
  const soul = SOUL_STRENGTHS.find((g) => g.id === p.soulStrength);
  if (soul) sources.push({ source: soul.name, modifiers: soul.modifiers });

  if (p.lightningRefinement > 0) {
    sources.push({
      source: `Lightning Refinement ×${p.lightningRefinement}`,
      modifiers: [{ key: 'maxHpPct', value: p.lightningRefinement * LIGHTNING_REFINEMENT_HP_PCT }],
    });
  }

  const minorTotals = new Map<ModifierKey, number>();
  let minorCount = 0;
  for (const point of state.circulation.opened) {
    const benefit = MINOR_BENEFITS[point];
    if (!benefit) continue;
    minorCount++;
    // Each rank of refinement (data/cycles.ts) adds the point's bonus again.
    const times = 1 + (state.gates.refined?.[point] ?? 0);
    for (const m of benefit) minorTotals.set(m.key, (minorTotals.get(m.key) ?? 0) + m.value * times);
  }
  if (minorCount) {
    sources.push({ source: `Minor acupoints (${minorCount})`, modifiers: [...minorTotals].map(([key, value]) => ({ key, value })) });
  }
  for (const gateId of state.gates.opened) {
    const gate = MAJOR_ACUPOINTS.find((m) => m.id === gateId);
    if (gate) sources.push({ source: gate.name, modifiers: gate.modifiers, layer: gate.layer });
  }
  sources.push(...acquiredModifierSources(state));
  // The Body Road (data/bodyRoad.ts): each realm reached, the stance worn, a trial's injury.
  sources.push(...bodyRoadModifierSources(state));

  const sect = away ? null : sectModifierSource(state);
  if (sect) sources.push(sect);
  if (!away) {
    sources.push(...formationModifierSources(state));
    sources.push(...abodeModifierSources(state));
    sources.push(...furnitureModifierSources(state));
  }
  sources.push(...beastModifierSources(state));
  sources.push(...puppetModifierSources(state));
  sources.push(...divinationModifierSources(state));
  sources.push(...fetterModifierSources(state));
  sources.push(...legacyModifierSources(state));
  sources.push(...trialModifierSources(state));
  sources.push(...daoTrialModifierSources(state));
  if (!away) sources.push(...hallModifierSources(state));
  sources.push(...companionModifierSources(state));
  sources.push(...friendModifierSources(state));
  sources.push(...whollyModifierSources(state));

  for (const [slot, itemId] of Object.entries(state.equipment) as [EquipSlot, string | null][]) {
    const equip = itemId ? ITEMS[itemId]?.equip : undefined;
    if (!itemId || !equip) continue;
    const level = state.refinement[slot] ?? 0;
    const called = state.weaponDeeds[itemId]?.name ? weaponLabel(state, itemId) : ITEMS[itemId].name;
    const name = level ? `${called} +${level}` : called;
    sources.push({
      source: isNatal(state, itemId) ? `${name}, your natal treasure` : name,
      modifiers: gearModifiers(state, slot, itemId),
    });
  }
  sources.push(...enchantmentSources(state));
  sources.push(...setModifierSources(state));
  sources.push(...supremeModifierSources(state));
  sources.push(...soulModifierSources(state));
  sources.push(...routeModifierSources(state));

  // The path, reduced when you are holding something it does not know. A martial path IS a weapon
  // style, so a spear cultivator with a fan in hand keeps only a fraction of what the path gives.
  const path = PATHS[p.activePath];
  const lvl = pathLevel(state, p.activePath);
  const matched = weaponMatches(state);
  const potency = pathPotency(state);
  sources.push({
    source: matched ? `${path.name} Lv ${lvl}` : `${path.name} Lv ${lvl} (wrong weapon)`,
    modifiers: path.perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * (lvl - 1) * potency * 10) / 10 })),
  });

  sources.push(...daoModifierSources(state));
  sources.push(...daoAbilitySources(state));
  const unique = uniqueDaoModifierSource(state);
  if (unique) sources.push(unique);
  sources.push(...masteryModifierSources(state));
  sources.push(...ideaModifierSources(state));

  // A pill waiting out your absence (Without End) gives nothing until you are back.
  for (const buff of state.buffs) if (!buff.asleep) sources.push({ source: buff.name, modifiers: buff.modifiers });
  // Violent weather takes something while it lasts (docs/TRAPS-AND-WEATHER-PLAN.md).
  const weather = weatherModifierSource(state);
  if (weather) sources.push(weather);

  return sources;
}

export function computeTotals(state: GameState): ModifierTotals {
  const totals = emptyTotals();
  const layering: Layering = { pile: {}, layers: {} };
  for (const src of collectSources(state)) {
    for (const m of src.modifiers) {
      if (src.layer && LAYERED.has(m.key)) {
        const layer = (layering.layers[src.layer] ??= {});
        layer[m.key] = (layer[m.key] ?? 0) + m.value;
      } else totals[m.key] += m.value;
    }
  }
  for (const key of LAYERED) {
    const layers = Object.values(layering.layers).map((l) => l[key] ?? 0).filter((v) => v !== 0);
    if (!layers.length) continue;
    layering.pile[key] = totals[key];
    totals[key] = multiplied(totals[key], layers);
  }
  LAYERING.set(totals, layering);
  return totals;
}

/**
 * Breakdown of one modifier key for tooltips. `effect`, for a key that layers, is what the bonus
 * really adds to the total as things stand (what losing it would cost): +15% on a pile of +600% is
 * about +2%, and +15% in a layer of its own is +15%.
 */
export function breakdown(state: GameState, key: ModifierKey): { source: string; value: number; layer?: BonusLayer; effect?: number }[] {
  const rows: { source: string; value: number; layer?: BonusLayer }[] = [];
  for (const src of collectSources(state)) {
    const value = src.modifiers.filter((m) => m.key === key).reduce((s, m) => s + m.value, 0);
    if (value !== 0) rows.push({ source: src.source, value, layer: LAYERED.has(key) ? src.layer : undefined });
  }
  if (!LAYERED.has(key)) return rows;
  const sumOf = (layer?: BonusLayer) => rows.filter((r) => r.layer === layer).reduce((s, r) => s + r.value, 0);
  return rows.map((r) => {
    const sum = sumOf(r.layer);
    const without = 100 + sum - r.value;
    return { ...r, effect: without > 0 ? ((100 + sum) / without - 1) * 100 : undefined };
  });
}

/**
 * What a chosen set of sources really adds to one key's final total, set beside the final total:
 * the total with them minus the total without them, combined the way computeTotals does it (a
 * layer multiplies the pile, so +100% in the pile then +50% in a layer is +200%, not +150%).
 * Penalties and bonuses mix freely: the figure is what losing those sources would cost.
 */
export function contributionOf(
  rows: { source: string; value: number; layer?: BonusLayer }[],
  key: ModifierKey,
  isMine: (source: string) => boolean,
): { from: number; total: number } {
  const final = (list: typeof rows) => {
    if (!LAYERED.has(key)) return list.reduce((a, r) => a + r.value, 0);
    const layers: Partial<Record<BonusLayer, number>> = {};
    let pile = 0;
    for (const r of list) {
      if (r.layer) layers[r.layer] = (layers[r.layer] ?? 0) + r.value;
      else pile += r.value;
    }
    const each = Object.values(layers).filter((v) => v !== 0);
    return each.length ? multiplied(pile, each) : pile;
  };
  const total = final(rows);
  return { from: total - final(rows.filter((r) => !isMine(r.source))), total };
}
