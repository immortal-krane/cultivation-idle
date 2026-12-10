import { FIERCE_RUIN_WITH_SALVAGE } from '../../data/imprints';
import { workedIn } from './refined';
import { FIRE_MODES, FIRE_SKILLS, LEVEL_QUALITY, LEVEL_SPEED_PCT, LEVEL_YIELD_PCT, modeName, QUALITY_BASE, QUALITY_SKILLS, QUALITY_THRESHOLDS, type FireMode } from '../../data/crafting';
import { atUnity } from './daoAbilities';
import { ITEMS } from '../../data/items';
import { SKILLS } from '../../data/skills';
import type { SkillActionDef, SkillId, ToolKind } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { itemCount, removeItem, returnToRing } from './inventory';
import { effectiveLuck, luckyRoll } from './luck';
import { comprehension, skillLevel } from './skills';

// Craft quality. See docs/SPEC.md (M2) §2.

export const LUCK_QUALITY_SPREAD = 30;

export function isQualitySkill(skill: SkillId): boolean {
  return skill in QUALITY_SKILLS;
}

export function toolQuality(state: GameState, kind: ToolKind): number {
  const id = state.crafting[kind];
  return id ? (ITEMS[id]?.tool?.quality ?? 0) : 0;
}

/** Deterministic part of the quality score (everything except the luck roll). */
export function qualityParts(g: GameContext, def: SkillActionDef): { label: string; value: number }[] {
  const s = g.state;
  const tool = QUALITY_SKILLS[def.skill];
  if (!tool) return [];
  const toolId = s.crafting[tool];
  const flameId = s.crafting.flame;
  const mode = FIRE_MODES[s.crafting.fireMode];
  const parts = [
    { label: 'Base', value: QUALITY_BASE },
    { label: 'Comprehension', value: comprehension(s, def) * 0.3 },
    { label: 'Level advantage', value: Math.min(15, Math.max(0, (skillLevel(s, def.skill) - def.level) * 0.5)) },
    { label: toolId ? ITEMS[toolId].name : `No ${tool}`, value: toolQuality(s, tool) },
  ];
  // A flame only for the crafts over a fire; the others' tools count for a furnace and a flame.
  if (FIRE_SKILLS.has(def.skill)) parts.push({ label: flameId ? ITEMS[flameId].name : 'Mundane fire', value: toolQuality(s, 'flame') });
  parts.push({ label: FIRE_SKILLS.has(def.skill) ? `${mode.name} fire` : `${modeName(def.skill, s.crafting.fireMode)} pace`, value: mode.quality });
  if (g.mods().craftQualityFlat) parts.push({ label: 'Bonuses', value: g.mods().craftQualityFlat });
  // A refined material worked in (roadmap stage 58, systems/refined.ts), while you hold one.
  const worked = workedIn(s, def);
  if (worked) parts.push({ label: `Worked in: ${worked.name}`, value: worked.quality });
  const level = skillLevel(s, def.skill) * LEVEL_QUALITY;
  if (level > 0) parts.push({ label: `${SKILLS[def.skill].name} level`, value: Math.round(level * 10) / 10 });
  return parts;
}

export function qualityBase(g: GameContext, def: SkillActionDef): number {
  return qualityParts(g, def).reduce((sum, p) => sum + p.value, 0);
}

export function rollQuality(g: GameContext, def: SkillActionDef): number {
  const luck = effectiveLuck(g.state, g.mods());
  return qualityBase(g, def) + (luckyRoll(g.state.rng, luck) - 0.5) * LUCK_QUALITY_SPREAD;
}

export function qualityTier(score: number): number {
  return QUALITY_THRESHOLDS.filter((t) => score >= t).length;
}

/** The grade a craft comes out at, held under the cap set for its skill (Armyman654). */
export function cappedTier(state: GameState, skill: SkillId, tier: number): number {
  const cap = state.crafting.qualityCap?.[skill];
  return cap === undefined ? tier : Math.min(tier, cap);
}

export function setQualityCap(g: GameContext, skill: SkillId, cap: number | null): void {
  const c = (g.state.crafting.qualityCap ??= {});
  if (cap === null) delete c[skill];
  else c[skill] = Math.max(0, Math.min(QUALITY_THRESHOLDS.length, Math.floor(cap)));
  g.invalidate();
}

/** What a profession's level is worth in its own work (data/crafting.ts, LEVEL_*). Farming has its own. */
export function professionLevelBonus(state: GameState, skill: SkillId): { speedPct: number; yieldPct: number; quality: number } {
  const level = skillLevel(state, skill);
  const kind = SKILLS[skill].kind;
  return {
    speedPct: kind === 'artisan' ? Math.round(level * LEVEL_SPEED_PCT * 10) / 10 : 0,
    yieldPct: kind === 'gathering' && skill !== 'farming' ? Math.round(level * LEVEL_YIELD_PCT * 10) / 10 : 0,
    quality: isQualitySkill(skill) ? Math.round(level * LEVEL_QUALITY * 10) / 10 : 0,
  };
}

/** The tiers reachable with the worst and best luck roll. */
export function qualityTierRange(g: GameContext, def: SkillActionDef): [number, number] {
  const base = qualityBase(g, def);
  return [qualityTier(base - LUCK_QUALITY_SPREAD / 2), qualityTier(base + LUCK_QUALITY_SPREAD / 2)];
}

export function craftTimeMult(state: GameState, def: SkillActionDef, plain = false): number {
  // A puppet or apprentice always works at the Steady pace, whatever you chose: they make no quality.
  return isQualitySkill(def.skill) && !plain ? FIRE_MODES[state.crafting.fireMode].timeMult : 1;
}

export function ruinChance(state: GameState, def: SkillActionDef): number {
  // The Clean Pill.
  if (def.skill === 'alchemy' && atUnity(state, 'alchemy')) return 0;
  if (!isQualitySkill(def.skill)) return 0;
  // Salvage the Prototype (Imprint Tree): a Fierce fire ruins less, and still costs its quality.
  if (state.crafting.fireMode === 'fierce' && (state.legacy.perks.salvagePrototype ?? 0) > 0) return FIERCE_RUIN_WITH_SALVAGE;
  return FIRE_MODES[state.crafting.fireMode].ruinChance;
}

export function setFireMode(g: GameContext, mode: FireMode): void {
  if (FIRE_MODES[mode]) g.state.crafting.fireMode = mode;
}

export function equipTool(g: GameContext, itemId: string): boolean {
  const s = g.state;
  const tool = ITEMS[itemId]?.tool;
  if (!tool || itemCount(s, itemId) <= 0) return false;
  const current = s.crafting[tool.kind];
  removeItem(s, itemId, 1);
  if (current) returnToRing(s, current);
  s.crafting[tool.kind] = itemId;
  g.log(`You set up the ${ITEMS[itemId].name}.`, 'info');
  return true;
}

export function unequipTool(g: GameContext, kind: ToolKind): void {
  const s = g.state;
  const current = s.crafting[kind];
  if (!current) return;
  returnToRing(s, current);
  s.crafting[kind] = null;
}
