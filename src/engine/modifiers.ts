import { beyondSources } from './systems/beyond';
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
import { companionModifierSources } from './systems/companions';
import { friendModifierSources } from './systems/friendship';
import { puppetModifierSources } from './systems/puppets';
import { acquiredModifierSources } from './systems/physique';
import { rootModifierSources } from './systems/character';
import { worldSource } from '../data/story';
import { titleBonus, titleName, wornTitleId } from '../data/titles';
import { gearModifiers, isNatal } from './systems/natal';
import { curseSources } from './systems/curse';
import { clanSources } from './systems/clan';
import { universeSources } from './systems/universe';
import { raceOf } from '../data/races';
import { sectModifierSource } from './systems/sect';
import { ITEMS } from '../data/items';
import { MANUALS } from '../data/manuals';
import { CORE_GRADES, FOUNDATION_GRADES, REALMS, SOUL_STRENGTHS } from '../data/realms';
import { bodyModifierSource } from './systems/ascent';
import type { Modifier, ModifierKey } from '../data/types';
import type { GameState, ModifierTotals } from './state';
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

export interface ModifierSource {
  source: string;
  modifiers: Modifier[];
}

const KEYS: ModifierKey[] = [
  'cultivationPct', 'cultivationMorePct', 'attackMorePct', 'maxHpMorePct', 'skillXpPct', 'skillSpeedPct', 'gatherYieldPct', 'preserveChancePct', 'breakthroughChance',
  'maxHpFlat', 'maxHpPct', 'attackFlat', 'attackPct', 'physiqueFlat', 'qiShieldFlat', 'soulDefenseFlat',
  'accuracyFlat', 'evasionFlat', 'critChancePct', 'attackSpeedPct', 'maxQiFlat', 'qiRegenFlat', 'hpRegenFlat',
  'lifestealPct', 'pathXpPct', 'swordIntentGainPct', 'bloodQiGainPct', 'toxicityThreshold', 'lootChancePct',
  'luckFlat', 'tribulationResistPct', 'insightPct', 'stabilityPct', 'heartDemonResist',
  'turbulenceDecayPct', 'toxicityDecayPct', 'acupointChancePct', 'opportunityChancePct', 'purityCapFlat',
  'farmingSpeedPct', 'farmingYieldPct', 'temperingPct', 'craftQualityFlat', 'lifespanFlat',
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
  for (const src of partingLessonSources(state)) sources.push(src);

  // Whatever is living in your aperture (docs/SPEC.md (M15) §2).
  for (const src of guSources(state)) sources.push(src);

  // Spiritual sense hardens the soul and draws opportunity (docs/SPEC.md (M11) §2).
  sources.push({ source: 'Spiritual sense', modifiers: senseModifiers(state) });

  // Heaven and Earth Treasures, and the sect you lead (docs/SPEC.md (M9)).
  for (const t of treasureSources(state)) sources.push({ source: t.label, modifiers: t.modifiers });
  const ownSect = ownSectModifiers(state);
  if (ownSect.length) sources.push({ source: state.ownSect.name || 'Your sect', modifiers: ownSect });
  const veins = veinModifiers(state);
  if (veins.length) sources.push({ source: 'Spirit veins you hold', modifiers: veins });

  // The spirit root's gifts: one per element, thinner the more there are (data/roots.ts).
  sources.push(...rootModifierSources(state));

  // A curse from above (systems/curse.ts): what it takes.
  sources.push(...curseSources(state));
  sources.push(...clanSources(state));
  sources.push(...universeSources(state));
  sources.push(...beyondSources(state));
  sources.push(...immortalSources(state));
  const race = raceOf(state);
  if (race.modifiers.length) sources.push({ source: `Born ${race.name === 'Divine' ? 'divine' : `a ${race.name.toLowerCase()}`}`, modifiers: race.modifiers });

  // The title you wear (data/titles.ts): a little of the deed that earned it.
  const titleId = wornTitleId(state);
  const titleMod = titleId ? titleBonus(titleId) : null;
  if (titleId && titleMod) sources.push({ source: `Title: the ${titleName(titleId, p.gender)}`, modifiers: [titleMod] });

  // A life born after the story's end (data/story.ts, worldSource).
  const world = worldSource(state.story?.world ?? null);
  if (world) sources.push(world);

  // Your physique, at its rank (data/physiqueRanks.ts). An ordinary body gives nothing.
  const body = bodyModifierSource(state);
  if (body) sources.push(body);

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
    if (gate) sources.push({ source: gate.name, modifiers: gate.modifiers });
  }
  sources.push(...acquiredModifierSources(state));

  const sect = sectModifierSource(state);
  if (sect) sources.push(sect);
  sources.push(...formationModifierSources(state));
  sources.push(...abodeModifierSources(state));
  sources.push(...furnitureModifierSources(state));
  sources.push(...beastModifierSources(state));
  sources.push(...puppetModifierSources(state));
  sources.push(...divinationModifierSources(state));
  sources.push(...legacyModifierSources(state));
  sources.push(...companionModifierSources(state));
  sources.push(...friendModifierSources(state));

  for (const [slot, itemId] of Object.entries(state.equipment) as [EquipSlot, string | null][]) {
    const equip = itemId ? ITEMS[itemId]?.equip : undefined;
    if (!itemId || !equip) continue;
    const level = state.refinement[slot] ?? 0;
    const name = level ? `${ITEMS[itemId].name} +${level}` : ITEMS[itemId].name;
    sources.push({
      source: isNatal(state, itemId) ? `${name}, your natal treasure` : name,
      modifiers: gearModifiers(state, slot, itemId),
    });
  }
  sources.push(...setModifierSources(state));
  sources.push(...supremeModifierSources(state));
  sources.push(...soulModifierSources(state));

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
  const unique = uniqueDaoModifierSource(state);
  if (unique) sources.push(unique);
  sources.push(...masteryModifierSources(state));

  for (const buff of state.buffs) sources.push({ source: buff.name, modifiers: buff.modifiers });

  return sources;
}

export function computeTotals(state: GameState): ModifierTotals {
  const totals = emptyTotals();
  for (const src of collectSources(state)) {
    for (const m of src.modifiers) totals[m.key] += m.value;
  }
  return totals;
}

/** Breakdown of one modifier key for tooltips. */
export function breakdown(state: GameState, key: ModifierKey): { source: string; value: number }[] {
  const out: { source: string; value: number }[] = [];
  for (const src of collectSources(state)) {
    const value = src.modifiers.filter((m) => m.key === key).reduce((s, m) => s + m.value, 0);
    if (value !== 0) out.push({ source: src.source, value });
  }
  return out;
}
