import { FIRE_MODES, QUALITY_BASE, QUALITY_SKILLS, QUALITY_THRESHOLDS, type FireMode } from '../../data/crafting';
import { ITEMS } from '../../data/items';
import type { SkillActionDef, SkillId, ToolKind } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { addItem, itemCount, removeItem } from './inventory';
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
    { label: flameId ? ITEMS[flameId].name : 'Mundane fire', value: toolQuality(s, 'flame') },
    { label: `${mode.name} fire`, value: mode.quality },
  ];
  if (g.mods().craftQualityFlat) parts.push({ label: 'Bonuses', value: g.mods().craftQualityFlat });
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

/** The tiers reachable with the worst and best luck roll. */
export function qualityTierRange(g: GameContext, def: SkillActionDef): [number, number] {
  const base = qualityBase(g, def);
  return [qualityTier(base - LUCK_QUALITY_SPREAD / 2), qualityTier(base + LUCK_QUALITY_SPREAD / 2)];
}

export function craftTimeMult(state: GameState, def: SkillActionDef): number {
  return isQualitySkill(def.skill) ? FIRE_MODES[state.crafting.fireMode].timeMult : 1;
}

export function ruinChance(state: GameState, def: SkillActionDef): number {
  return isQualitySkill(def.skill) ? FIRE_MODES[state.crafting.fireMode].ruinChance : 0;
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
  if (current) addItem(s, current, 1);
  s.crafting[tool.kind] = itemId;
  g.log(`You set up the ${ITEMS[itemId].name}.`, 'info');
  return true;
}

export function unequipTool(g: GameContext, kind: ToolKind): void {
  const s = g.state;
  const current = s.crafting[kind];
  if (!current) return;
  addItem(s, current, 1);
  s.crafting[kind] = null;
}
